(function (global) {
  'use strict';

  const SYSTEM_PROMPT = [
    'You are ScrapeCraft Recipe Synthesizer.',
    'Given a compact HTML DOM skeleton and a user extraction prompt, output ONLY valid JSON (no markdown fences) matching:',
    '{"containerSelector":"css","fields":[{"name":"ColName","selector":"relative css or :scope","attr":"text|href|src"}],"nextSelector":"css or empty"}',
    'Never return JavaScript code. Only valid CSS selectors.'
  ].join(' ');

  function extractJsonBlock(text) {
    const cleaned = String(text || '').replace(/```json|```/gi, '').trim();
    const start = cleaned.indexOf('{');
    const end = cleaned.lastIndexOf('}');
    if (start === -1 || end === -1 || end <= start) {
      throw new Error('AI response did not contain a valid JSON recipe.');
    }
    const parsed = JSON.parse(cleaned.slice(start, end + 1));
    if (!parsed || typeof parsed.containerSelector !== 'string' || !Array.isArray(parsed.fields)) {
      throw new Error('Invalid recipe schema returned by AI.');
    }
    return parsed;
  }

  async function generateRecipe({ provider, apiKey, model, userPrompt, skeleton }) {
    const promptText = `User wants: ${userPrompt}\n\nDOM Skeleton:\n${skeleton}`;

    if (provider === 'ollama') {
      const endpoint = (apiKey && apiKey.startsWith('http')) ? apiKey : 'http://localhost:11434/api/chat';
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model: model || 'llama3.1',
          stream: false,
          messages: [
            { role: 'system', content: SYSTEM_PROMPT },
            { role: 'user', content: promptText }
          ]
        })
      });
      if (!res.ok) throw new Error('Ollama request failed (' + res.status + ')');
      const data = await res.json();
      return extractJsonBlock(data?.message?.content || '');
    }

    if (!apiKey) {
      throw new Error('Enter your BYOK API key (or switch to Smart Auto-Detect for $0 zero-key mode).');
    }

    if (provider === 'gemini') {
      const mdl = model || 'gemini-2.0-flash';
      const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(mdl)}:generateContent?key=${encodeURIComponent(apiKey)}`;
      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: SYSTEM_PROMPT + '\n\n' + promptText }] }]
        })
      });
      if (!res.ok) throw new Error('Gemini API error (' + res.status + ')');
      const data = await res.json();
      const text = data?.candidates?.[0]?.content?.parts?.[0]?.text || '';
      return extractJsonBlock(text);
    }

    if (provider === 'anthropic') {
      const res = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-api-key': apiKey,
          'anthropic-version': '2023-06-01',
          'anthropic-dangerous-direct-browser-access': 'true'
        },
        body: JSON.stringify({
          model: model || 'claude-3-5-haiku-latest',
          max_tokens: 700,
          system: SYSTEM_PROMPT,
          messages: [{ role: 'user', content: promptText }]
        })
      });
      if (!res.ok) throw new Error('Anthropic API error (' + res.status + ')');
      const data = await res.json();
      const text = data?.content?.[0]?.text || '';
      return extractJsonBlock(text);
    }

    // Default: OpenAI or OpenRouter compatible
    const endpoint = provider === 'openrouter'
      ? 'https://openrouter.ai/api/v1/chat/completions'
      : 'https://api.openai.com/v1/chat/completions';
    const res = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': 'Bearer ' + apiKey
      },
      body: JSON.stringify({
        model: model || (provider === 'openrouter' ? 'openai/gpt-4o-mini' : 'gpt-4o-mini'),
        temperature: 0.1,
        messages: [
          { role: 'system', content: SYSTEM_PROMPT },
          { role: 'user', content: promptText }
        ]
      })
    });
    if (!res.ok) throw new Error((provider === 'openrouter' ? 'OpenRouter' : 'OpenAI') + ' API error (' + res.status + ')');
    const data = await res.json();
    const text = data?.choices?.[0]?.message?.content || '';
    return extractJsonBlock(text);
  }

  global.ScrapeCraftAI = { generateRecipe };
})(window);
