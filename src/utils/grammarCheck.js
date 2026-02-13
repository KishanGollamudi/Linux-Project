const LANGUAGE_TOOL_URL = 'http://127.0.0.1:8081/v2/check';

export const checkGrammar = async (text) => {
  const body = new URLSearchParams({
    text,
    language: 'en-US'
  });

  const response = await fetch(LANGUAGE_TOOL_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded'
    },
    body: body.toString()
  });

  if (!response.ok) {
    throw new Error('LanguageTool local server unavailable');
  }

  const data = await response.json();
  return data.matches || [];
};
