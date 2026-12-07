/* ============================================================
   Manto — catálogo demonstrativo de camisas de time
   Preços, fretes e notas fictícios, criados para ilustrar o conceito.
   Os nomes de lojas são reais, mas nenhuma oferta é uma cotação real.
   Para editar o catálogo, altere os objetos em CAMISAS.
   ============================================================ */

(function () {
  'use strict';

  /* Varejistas de confiança e lojas oficiais (produtos novos e originais).
     Nomes reais usados apenas para ilustrar o conceito; preços e notas
     são fictícios e não representam cotações dessas lojas. */
  window.LOJAS = {
    'FutFanatics':    { nota: 4.9, cor: '#0b8a4a', tipo: 'Especializada' },
    'Netshoes':       { nota: 4.8, cor: '#ff5a00', tipo: 'Varejista' },
    'Centauro':       { nota: 4.7, cor: '#0033a0', tipo: 'Varejista' },
    'Magazine Luiza': { nota: 4.6, cor: '#0086ff', tipo: 'Varejista' },
    'Nike':           { nota: 4.7, cor: '#111111', tipo: 'Loja oficial' },
    'adidas':         { nota: 4.7, cor: '#1f1f1f', tipo: 'Loja oficial' },
    'Puma':           { nota: 4.6, cor: '#2e2e2e', tipo: 'Loja oficial' }
  };

  /* Comportamento de cada loja na geração das ofertas */
  const PERFIL = {
    'FutFanatics':    { delta: -6, desconto: 0.82, frete: 19.9, tamanhos: ['P', 'M', 'G', 'GG', 'XG'] },
    'Netshoes':       { delta: 8,  desconto: 0.86, frete: 0,    tamanhos: ['P', 'M', 'G', 'GG', 'XG'] },
    'Centauro':       { delta: 16, desconto: 0.88, frete: 0,    tamanhos: ['P', 'M', 'G', 'GG'] },
    'Magazine Luiza': { delta: 22, desconto: 0.90, frete: 0,    tamanhos: ['P', 'M', 'G', 'GG'] },
    'Nike':           { delta: 30, desconto: 0,    frete: 0,    tamanhos: ['P', 'M', 'G', 'GG', 'XG'] },
    'adidas':         { delta: 26, desconto: 0,    frete: 0,    tamanhos: ['P', 'M', 'G', 'GG', 'XG'] },
    'Puma':           { delta: 28, desconto: 0,    frete: 0,    tamanhos: ['P', 'M', 'G', 'GG'] }
  };

  /* Marca esportiva de cada time na temporada 2025.
     A loja oficial só entra na comparação quando a marca tem loja aqui. */
  const MARCAS = {
    'Flamengo': 'adidas', 'Corinthians': 'Nike', 'Palmeiras': 'Puma',
    'São Paulo': 'New Balance', 'Vasco da Gama': 'Kappa', 'Fluminense': 'Umbro',
    'Botafogo': 'Reebok', 'Grêmio': 'Umbro', 'Internacional': 'adidas',
    'Cruzeiro': 'adidas', 'Atlético-MG': 'adidas', 'Bahia': 'Puma',
    'Santos': 'Umbro', 'Fortaleza': 'Volt', 'Real Madrid': 'adidas',
    'Barcelona': 'Nike', 'Manchester United': 'adidas', 'Liverpool': 'Nike',
    'Milan': 'Puma', 'PSG': 'Nike', 'Boca Juniors': 'adidas',
    'River Plate': 'adidas', 'Brasil': 'Nike', 'Argentina': 'adidas'
  };

  const LOJA_DA_MARCA = { Nike: 'Nike', adidas: 'adidas', Puma: 'Puma' };
  const VAREJISTAS = ['FutFanatics', 'Netshoes', 'Centauro', 'Magazine Luiza'];

  const precoQuebrado = (valor) => Math.max(49.9, Math.round(valor / 10) * 10 - 0.1);

  function gerarOfertas(camisa) {
    const inicio = camisa.seed % VAREJISTAS.length;
    const escolhidas = [];

    for (let i = 0; i < 3; i++) {
      escolhidas.push(VAREJISTAS[(inicio + i) % VAREJISTAS.length]);
    }

    /* Retrôs ficam fora da loja oficial: o fornecedor da época pode ser outro. */
    if (camisa.versao !== 'Retrô') {
      const lojaOficial = LOJA_DA_MARCA[MARCAS[camisa.time]];
      if (lojaOficial) escolhidas.push(lojaOficial);
    }

    return escolhidas.map((nome, i) => {
      const perfil = PERFIL[nome];
      const variacao = ((camisa.seed * 11 + i * 17) % 17) - 8;
      const preco = precoQuebrado(camisa.base + perfil.delta + variacao);
      const precoDe = perfil.desconto === 0 ? null : precoQuebrado(preco / perfil.desconto);

      return {
        loja: nome,
        preco,
        precoDe: precoDe && precoDe > preco ? precoDe : null,
        frete: perfil.frete,
        tamanhos: perfil.tamanhos.slice(),
        parcelas: preco >= 350 ? 6 : preco >= 200 ? 4 : 3,
        url: '#'
      };
    });
  }

  /* ------------------------------------------------------------
     Catálogo
     padrao: listras | listras3 | faixas | faixa | faixa-h | faixa-diagonal | liso
     cores:  [principal, secundária, detalhe]
     ------------------------------------------------------------ */
  const CAMISAS = [
    {
      id: 'flamengo-2025-casa', time: 'Flamengo', liga: 'Brasileirão Série A',
      temporada: '2025', versao: 'Torcedor', titulo: 'Camisa Flamengo 2025 Casa',
      padrao: 'faixas', cores: ['#c8102e', '#141414', '#f7f7f2'],
      base: 199.9, seed: 1, avaliacao: 4.9, avaliacoes: 312, destaque: true,
      descricao: 'O clássico rubro-negro em listras horizontais, com gola polo e acabamento em branco. Tecido leve e respirável para o dia a dia de torcida.'
    },
    {
      id: 'corinthians-2025-casa', time: 'Corinthians', liga: 'Brasileirão Série A',
      temporada: '2025', versao: 'Torcedor', titulo: 'Camisa Corinthians 2025 Casa',
      padrao: 'liso', cores: ['#f4f4ef', '#111111', '#111111'],
      base: 189.9, seed: 2, avaliacao: 4.8, avaliacoes: 287,
      descricao: 'Manto alvinegro de linhas limpas, com escudo-tonal aplicado no peito e detalhes pretos na gola e nas mangas.'
    },
    {
      id: 'palmeiras-2025-casa', time: 'Palmeiras', liga: 'Brasileirão Série A',
      temporada: '2025', versao: 'Torcedor', titulo: 'Camisa Palmeiras 2025 Casa',
      padrao: 'liso', cores: ['#006437', '#f7f7f2', '#f7f7f2'],
      base: 189.9, seed: 3, avaliacao: 4.8, avaliacoes: 265, destaque: true,
      descricao: 'Verde tradicional com caimento esportivo, gola em V e painéis laterais que ajudam na ventilação.'
    },
    {
      id: 'palmeiras-2025-fora', time: 'Palmeiras', liga: 'Brasileirão Série A',
      temporada: '2025', versao: 'Torcedor', titulo: 'Camisa Palmeiras 2025 Fora',
      padrao: 'liso', cores: ['#f2f3ec', '#006437', '#006437'],
      base: 179.9, seed: 4, avaliacao: 4.7, avaliacoes: 98,
      descricao: 'Versão para jogos fora de casa, em off-white com detalhes verdes e um toque minimalista no design.'
    },
    {
      id: 'sao-paulo-2025-casa', time: 'São Paulo', liga: 'Brasileirão Série A',
      temporada: '2025', versao: 'Torcedor', titulo: 'Camisa São Paulo 2025 Casa',
      padrao: 'liso', cores: ['#f5f5f1', '#d0021b', '#111111'],
      base: 184.9, seed: 5, avaliacao: 4.7, avaliacoes: 241,
      descricao: 'Branco soberano com faixas discretas em vermelho e preto, homenageando a tradição tricolor do Morumbi.'
    },
    {
      id: 'vasco-2025-casa', time: 'Vasco da Gama', liga: 'Brasileirão Série A',
      temporada: '2025', versao: 'Torcedor', titulo: 'Camisa Vasco 2025 Casa',
      padrao: 'faixa-diagonal', cores: ['#f7f7f2', '#111111', '#111111'],
      base: 189.9, seed: 6, avaliacao: 4.8, avaliacoes: 203,
      descricao: 'A faixa diagonal mais famosa do Brasil sobre branco, com gola careca preta e tecido de toque macio.'
    },
    {
      id: 'fluminense-2025-casa', time: 'Fluminense', liga: 'Brasileirão Série A',
      temporada: '2025', versao: 'Torcedor', titulo: 'Camisa Fluminense 2025 Casa',
      padrao: 'listras3', cores: ['#7a1f3d', '#006b3f', '#f5f5f0'],
      base: 179.9, seed: 7, avaliacao: 4.7, avaliacoes: 176,
      descricao: 'Tricolor de listras verticais granada, verde e branco. Modelo torcedor com escudo bordado e gola personalizada.'
    },
    {
      id: 'botafogo-2025-casa', time: 'Botafogo', liga: 'Brasileirão Série A',
      temporada: '2025', versao: 'Torcedor', titulo: 'Camisa Botafogo 2025 Casa',
      padrao: 'listras', cores: ['#111111', '#f5f5f0', '#111111'],
      base: 199.9, seed: 8, avaliacao: 4.8, avaliacoes: 198, destaque: true,
      descricao: 'Listras verticais alvinegras com estrela solitária em destaque. Caimento reto e confortável para arquibancada.'
    },
    {
      id: 'gremio-2025-casa', time: 'Grêmio', liga: 'Brasileirão Série A',
      temporada: '2025', versao: 'Torcedor', titulo: 'Camisa Grêmio 2025 Casa',
      padrao: 'listras3', cores: ['#0d5aa7', '#111111', '#f5f5f0'],
      base: 189.9, seed: 9, avaliacao: 4.8, avaliacoes: 221,
      descricao: 'Tricolor gaúcho em listras verticais azul, preto e branco, com gola polo e punhos contrastantes.'
    },
    {
      id: 'internacional-2025-casa', time: 'Internacional', liga: 'Brasileirão Série A',
      temporada: '2025', versao: 'Torcedor', titulo: 'Camisa Internacional 2025 Casa',
      padrao: 'liso', cores: ['#c8102e', '#f7f7f2', '#f7f7f2'],
      base: 189.9, seed: 10, avaliacao: 4.8, avaliacoes: 239,
      descricao: 'Vermelho vivo com mangas brancas e detalhes discretos. Modelo leve, pensado para os dias de Beira-Rio.'
    },
    {
      id: 'cruzeiro-2025-casa', time: 'Cruzeiro', liga: 'Brasileirão Série A',
      temporada: '2025', versao: 'Torcedor', titulo: 'Camisa Cruzeiro 2025 Casa',
      padrao: 'liso', cores: ['#1a2f8f', '#f7f7f2', '#f7f7f2'],
      base: 179.9, seed: 11, avaliacao: 4.7, avaliacoes: 187,
      descricao: 'Azul celeste em tecido de gramatura média, com gola fechada e detalhes brancos nas laterais.'
    },
    {
      id: 'atletico-mg-2025-casa', time: 'Atlético-MG', liga: 'Brasileirão Série A',
      temporada: '2025', versao: 'Torcedor', titulo: 'Camisa Atlético-MG 2025 Casa',
      padrao: 'listras', cores: ['#111111', '#f5f5f0', '#111111'],
      base: 189.9, seed: 12, avaliacao: 4.8, avaliacoes: 254,
      descricao: 'Alvinegro de listras verticais com faixa preta no peito. Acabamento reforçado e escudo em silicone.'
    },
    {
      id: 'bahia-2025-casa', time: 'Bahia', liga: 'Brasileirão Série A',
      temporada: '2025', versao: 'Torcedor', titulo: 'Camisa Bahia 2025 Casa',
      padrao: 'listras3', cores: ['#1a4fa0', '#d0021b', '#f5f5f0'],
      base: 174.9, seed: 13, avaliacao: 4.7, avaliacoes: 143,
      descricao: 'Tricolor de listras azuis, vermelhas e brancas. Modelo com gola careca e tecido de secagem rápida.'
    },
    {
      id: 'santos-2025-casa', time: 'Santos', liga: 'Brasileirão Série A',
      temporada: '2025', versao: 'Torcedor', titulo: 'Camisa Santos 2025 Casa',
      padrao: 'liso', cores: ['#f5f5f0', '#111111', '#111111'],
      base: 179.9, seed: 14, avaliacao: 4.7, avaliacoes: 167,
      descricao: 'O branco clássico do Peixe com gola e punhos pretos. Simples, leve e fácil de combinar.'
    },
    {
      id: 'fortaleza-2025-casa', time: 'Fortaleza', liga: 'Brasileirão Série A',
      temporada: '2025', versao: 'Torcedor', titulo: 'Camisa Fortaleza 2025 Casa',
      padrao: 'listras3', cores: ['#1a4fa0', '#d0021b', '#f5f5f0'],
      base: 169.9, seed: 15, avaliacao: 4.6, avaliacoes: 121,
      descricao: 'Tricolor de listras verticais com escudo no peito e detalhes em branco. Boa pedida para o calor da Arena Castelão.'
    },
    {
      id: 'real-madrid-2025-casa', time: 'Real Madrid', liga: 'La Liga',
      temporada: '2025', versao: 'Torcedor', titulo: 'Camisa Real Madrid 2025 Casa',
      padrao: 'liso', cores: ['#f7f7f4', '#d4af37', '#1a1a1a'],
      base: 269.9, seed: 16, avaliacao: 4.9, avaliacoes: 402, destaque: true,
      descricao: 'Branco absoluto com detalhes dourados e gola limpa. Um dos mantos mais vendidos do catálogo.'
    },
    {
      id: 'barcelona-2025-casa', time: 'Barcelona', liga: 'La Liga',
      temporada: '2025', versao: 'Torcedor', titulo: 'Camisa Barcelona 2025 Casa',
      padrao: 'listras', cores: ['#a50044', '#004d98', '#edbb00'],
      base: 279.9, seed: 17, avaliacao: 4.9, avaliacoes: 388, destaque: true,
      descricao: 'Blaugrana de listras verticais com detalhes amarelos. Tecido leve com painéis de ventilação.'
    },
    {
      id: 'man-united-2025-casa', time: 'Manchester United', liga: 'Premier League',
      temporada: '2025', versao: 'Torcedor', titulo: 'Camisa Manchester United 2025 Casa',
      padrao: 'liso', cores: ['#da291c', '#fbe122', '#111111'],
      base: 259.9, seed: 18, avaliacao: 4.8, avaliacoes: 311,
      descricao: 'Vermelho intenso com gola preta e pequenos detalhes amarelos. Modelo torcedor com caimento europeu.'
    },
    {
      id: 'liverpool-2025-casa', time: 'Liverpool', liga: 'Premier League',
      temporada: '2025', versao: 'Torcedor', titulo: 'Camisa Liverpool 2025 Casa',
      padrao: 'liso', cores: ['#c8102e', '#f6eb61', '#f5f5f0'],
      base: 259.9, seed: 19, avaliacao: 4.8, avaliacoes: 295,
      descricao: 'O vermelho de Anfield com acabamento em amarelo discreto. Gola polo e tecido respirável.'
    },
    {
      id: 'milan-2025-casa', time: 'Milan', liga: 'Serie A',
      temporada: '2025', versao: 'Torcedor', titulo: 'Camisa Milan 2025 Casa',
      padrao: 'listras', cores: ['#c8102e', '#111111', '#f5f5f0'],
      base: 249.9, seed: 20, avaliacao: 4.8, avaliacoes: 276,
      descricao: 'Rossonero de listras verticais largas, com gola branca e detalhes minimalistas.'
    },
    {
      id: 'psg-2025-casa', time: 'PSG', liga: 'Ligue 1',
      temporada: '2025', versao: 'Torcedor', titulo: 'Camisa PSG 2025 Casa',
      padrao: 'faixa', cores: ['#0b1f4b', '#da291c', '#f5f5f0'],
      base: 259.9, seed: 21, avaliacao: 4.8, avaliacoes: 263,
      descricao: 'Azul-marinho com faixa central vermelha, inspirada no design clássico do clube parisiense.'
    },
    {
      id: 'boca-2025-casa', time: 'Boca Juniors', liga: 'Liga Argentina',
      temporada: '2025', versao: 'Torcedor', titulo: 'Camisa Boca Juniors 2025 Casa',
      padrao: 'faixa-h', cores: ['#0b2f6b', '#f7c600', '#f5f2e8'],
      base: 239.9, seed: 22, avaliacao: 4.7, avaliacoes: 189,
      descricao: 'Azul e ouro com a faixa horizontal inconfundível de La Bombonera. Gola polo e tecido encorpado.'
    },
    {
      id: 'river-2025-casa', time: 'River Plate', liga: 'Liga Argentina',
      temporada: '2025', versao: 'Torcedor', titulo: 'Camisa River Plate 2025 Casa',
      padrao: 'faixa-diagonal', cores: ['#f7f7f2', '#d0021b', '#111111'],
      base: 239.9, seed: 23, avaliacao: 4.7, avaliacoes: 176,
      descricao: 'Branco com a faixa vermelha diagonal que atravessa o peito. Clássico e atemporal.'
    },
    {
      id: 'brasil-2025-casa', time: 'Brasil', liga: 'Seleções',
      temporada: '2025', versao: 'Torcedor', titulo: 'Camisa Brasil 2025 Casa',
      padrao: 'liso', cores: ['#ffdf00', '#009c3b', '#002776'],
      base: 229.9, seed: 24, avaliacao: 4.9, avaliacoes: 512, destaque: true,
      descricao: 'Amarelo canarinho com detalhes verdes e azuis. A camisa mais procurada para jogos da seleção.'
    },
    {
      id: 'argentina-2025-casa', time: 'Argentina', liga: 'Seleções',
      temporada: '2025', versao: 'Torcedor', titulo: 'Camisa Argentina 2025 Casa',
      padrao: 'listras', cores: ['#75aadb', '#f5f5f0', '#111111'],
      base: 229.9, seed: 25, avaliacao: 4.9, avaliacoes: 467, destaque: true,
      descricao: 'Albiceleste de listras celestes e brancas, com gola preta e caimento confortável.'
    },
    {
      id: 'flamengo-1981-retro', time: 'Flamengo', liga: 'Brasileirão Série A',
      temporada: '1981', versao: 'Retrô', titulo: 'Camisa Flamengo 1981 Retrô',
      padrao: 'faixas', cores: ['#c8102e', '#141414', '#f5efe0'],
      base: 259.9, seed: 26, avaliacao: 4.9, avaliacoes: 204,
      descricao: 'Homenagem ao time de 1981: listras rubro-negras, gola vintage e tecido com toque retrô.'
    },
    {
      id: 'corinthians-1990-retro', time: 'Corinthians', liga: 'Brasileirão Série A',
      temporada: '1990', versao: 'Retrô', titulo: 'Camisa Corinthians 1990 Retrô',
      padrao: 'liso', cores: ['#f4f4ef', '#111111', '#111111'],
      base: 229.9, seed: 27, avaliacao: 4.7, avaliacoes: 98,
      descricao: 'Modelo inspirado nos anos 1990, com gola alta, escudo antigo e corte levemente mais solto.'
    },
    {
      id: 'brasil-1994-retro', time: 'Brasil', liga: 'Seleções',
      temporada: '1994', versao: 'Retrô', titulo: 'Camisa Brasil 1994 Retrô',
      padrao: 'liso', cores: ['#ffdf00', '#009c3b', '#002776'],
      base: 279.9, seed: 28, avaliacao: 4.8, avaliacoes: 176,
      descricao: 'O amarelo do tetra, com escudo comemorativo e detalhes em verde e azul. Colecionável.'
    },
    {
      id: 'flamengo-2025-jogador', time: 'Flamengo', liga: 'Brasileirão Série A',
      temporada: '2025', versao: 'Jogador', titulo: 'Camisa Flamengo 2025 Jogador',
      padrao: 'faixas', cores: ['#c8102e', '#141414', '#f7f7f2'],
      base: 329.9, seed: 29, avaliacao: 4.9, avaliacoes: 156,
      descricao: 'Versão jogador com tecido ultraleve, corte justo e costuras planas. A mesma linha usada em campo.'
    },
    {
      id: 'real-madrid-2025-jogador', time: 'Real Madrid', liga: 'La Liga',
      temporada: '2025', versao: 'Jogador', titulo: 'Camisa Real Madrid 2025 Jogador',
      padrao: 'liso', cores: ['#f7f7f4', '#d4af37', '#1a1a1a'],
      base: 399.9, seed: 30, avaliacao: 4.9, avaliacoes: 208,
      descricao: 'Versão de jogo com tecnologia de ventilação e caimento atlético. Acabamento premium em dourado.'
    },
    {
      id: 'corinthians-2025-jogador', time: 'Corinthians', liga: 'Brasileirão Série A',
      temporada: '2025', versao: 'Jogador', titulo: 'Camisa Corinthians 2025 Jogador',
      padrao: 'liso', cores: ['#f4f4ef', '#111111', '#111111'],
      base: 319.9, seed: 31, avaliacao: 4.8, avaliacoes: 132,
      descricao: 'Modelo de jogo com tecido mais leve e corte ajustado ao corpo. Detalhes em preto fosco.'
    },
    {
      id: 'brasil-2025-jogador', time: 'Brasil', liga: 'Seleções',
      temporada: '2025', versao: 'Jogador', titulo: 'Camisa Brasil 2025 Jogador',
      padrao: 'liso', cores: ['#ffdf00', '#009c3b', '#002776'],
      base: 349.9, seed: 32, avaliacao: 4.9, avaliacoes: 241,
      descricao: 'Versão jogador da amarelinha, com tecido de alta performance e escudo termo aplicado.'
    }
  ];

  function prepararOferta(oferta) {
    const preco = Number(oferta.preco);
    const tamanhos = Array.isArray(oferta.tamanhos)
      ? oferta.tamanhos.slice()
      : String(oferta.tamanhos || 'P,M,G,GG').split(',').map((tam) => tam.trim()).filter(Boolean);

    return {
      loja: oferta.loja,
      preco,
      precoDe: oferta.precoDe && Number(oferta.precoDe) > preco ? Number(oferta.precoDe) : null,
      frete: Number(oferta.frete) || 0,
      tamanhos,
      parcelas: oferta.parcelas || (preco >= 350 ? 6 : preco >= 200 ? 4 : 3),
      url: oferta.url || '#'
    };
  }

  window.CAMISAS = CAMISAS.map((camisa) => {
    const config = window.MANTO_CONFIG || {};
    const reais = (window.OFERTAS_REAIS && window.OFERTAS_REAIS.camisas) || {};
    const reaisDaCamisa = Array.isArray(reais[camisa.id]) ? reais[camisa.id] : null;

    /* Prioridade: ofertas importadas > ofertas manuais > ofertas geradas.
       Em modo de produção, modelo sem oferta importada fica fora do catálogo. */
    let baseOfertas;
    if (reaisDaCamisa && reaisDaCamisa.length) {
      baseOfertas = reaisDaCamisa;
    } else if (config.demonstracao === false) {
      baseOfertas = [];
    } else if (Array.isArray(camisa.ofertas) && camisa.ofertas.length) {
      baseOfertas = camisa.ofertas;
    } else {
      baseOfertas = gerarOfertas(camisa);
    }

    const ofertas = baseOfertas.map(prepararOferta);
    const precos = ofertas.map((oferta) => oferta.preco);
    const descontos = ofertas
      .filter((oferta) => oferta.precoDe)
      .map((oferta) => 1 - oferta.preco / oferta.precoDe);

    return {
      ...camisa,
      ofertas,
      ofertasImportadas: Boolean(reaisDaCamisa && reaisDaCamisa.length),
      precoMin: precos.length ? Math.min(...precos) : null,
      precoMax: precos.length ? Math.max(...precos) : null,
      descontoMax: descontos.length ? Math.round(Math.max(...descontos) * 100) : 0
    };
  });

  if ((window.MANTO_CONFIG || {}).demonstracao === false) {
    window.CAMISAS = window.CAMISAS.filter((camisa) => camisa.ofertas.length > 0);
  }
})();
