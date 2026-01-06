export default async function handler(req, res) {
  // Aceita POST (do form) e GET (para testes)
  const data = req.method === 'POST' ? req.body : req.query;

  // --- CONFIGURAÇÃO ADCOMBO ---
  const apiKey = '1b4d104afe5a74e06519cb2b12e6e2ec';
  const offerId = '36437';
  const countryCode = 'RO';
  const price = '159';
  // ----------------------------

  try {
    // Monta URL com parâmetros (Query String)
    const params = new URLSearchParams({
      api_key: apiKey,
      name: data.name || 'Cliente',
      phone: data.phone || '',
      offer_id: offerId,
      country_code: countryCode,
      price: price,
      base_url: 'https://' + (req.headers.host || 'seusite.com'),
      ip: req.headers['x-forwarded-for'] || '127.0.0.1',
      subacc: data.subacc || '' // ClickID do Google
    });

    const finalUrl = `https://api.adcombo.com/api/v2/order/create/?${params.toString()}`;
    
    console.log("Enviando para AdCombo...");

    const response = await fetch(finalUrl, { 
        method: 'GET',
        headers: { 'User-Agent': 'Mozilla/5.0 (Node.js/Vercel)' }
    });
    
    const resultText = await response.text();
    let resultJson;
    try { resultJson = JSON.parse(resultText); } catch (e) { throw new Error(resultText); }

    if (resultJson.code === 'ok') {
      // SUCESSO: Redireciona para a Home com flag de sucesso
      return res.redirect(302, '/?status=success');
    } else {
      // ERRO: Mostra na tela para debug
      return res.status(400).json({
        ERRO: "AdCombo recusou",
        RESPOSTA: resultJson,
        DADOS_ENVIADOS: Object.fromEntries(params)
      });
    }
  } catch (error) {
    return res.status(500).json({ erro_interno: error.message });
  }
}
