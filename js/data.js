/* ============================================================
   data.js — Fonte única de verdade do roteiro
   ------------------------------------------------------------
   - Coordenadas verificadas via OpenStreetMap (Nominatim),
     dez/2025, a partir dos endereços reais de cada local.
   - Preços: estimativas baseadas em fontes públicas recentes;
     a data da referência está indicada. Nada aqui é preço
     garantido — e horários ainda precisam ser confirmados para
     o período de festas de dezembro de 2026.
   ============================================================ */

(function () {
  'use strict';

  // Imagens locais (baixadas da Wikimedia Commons para img/ — site autônomo,
  // sem hotlink). Créditos por foto no objeto PHOTOS, logo abaixo.
  const IMG = {
    hero: 'img/local-hero.jpg',
    praca_roosevelt: 'img/local-praca_roosevelt.jpg',
    parque_augusta: 'img/local-parque_augusta.jpg',
    museu_futebol: 'img/local-museu_futebol.jpg',
    patio_higienopolis: 'img/local-patio_higienopolis.jpg',
    masp: 'img/local-masp.jpg',
    trianon: 'img/local-trianon.jpg',
    matarazzo: 'img/local-matarazzo.jpg',
    casa_das_rosas: 'img/local-casa_das_rosas.jpg',
    japan_house: 'img/local-japan_house.jpg',
    itau_cultural: 'img/local-itau_cultural.jpg',
    sesc_paulista: 'img/local-sesc_paulista.jpg',
    copan: 'img/local-copan.jpg',
    galeria_rock: 'img/local-galeria_rock.jpg',
    mercado_municipal: 'img/local-mercado_municipal.jpg',
    mosteiro_sao_bento: 'img/local-mosteiro_sao_bento.jpg',
    catedral_se: 'img/local-catedral_se.jpg',
    liberdade: 'img/local-liberdade.jpg',
    farol_santander: 'img/local-farol_santander.jpg',
    ibirapuera: 'img/local-ibirapuera.jpg',
    mac_usp: 'img/local-mac_usp.jpg',
    jardim_botanico: 'img/local-jardim_botanico.jpg',
    museu_ipiranga: 'img/local-parque_independencia.jpg',
    parque_independencia: 'img/local-parque_independencia.jpg',
    rua_augusta: 'img/local-rua_augusta.jpg',
    ed_esther: 'img/local-ed_esther.jpg'
  };

  // Carrosséis por atração: {src, credit, page} — o crédito (autor + licença)
  // é exigido pelas licenças CC e aparece no cartão e no lightbox.
  const C = (k) => 'img/att-' + k + '.jpg';
  const PHOTOS = {
    'att-praca-roosevelt': [
      { src: IMG.praca_roosevelt, credit: 'Foto: Ana Paula Hirama (CC BY-SA 2.0)', page: 'https://commons.wikimedia.org/wiki/File:Passeio_de_Helic%C3%B3ptero_em_S%C3%A3o_Paulo13.jpg' },
      { src: C('roosevelt-1'), credit: 'Foto: Alexandre Giesbrecht (CC BY 3.0)', page: 'https://commons.wikimedia.org/wiki/File:Praca_Roosevelt_02.jpg' }
    ],
    'att-parque-augusta': [
      { src: IMG.parque_augusta, credit: 'Foto: Sturm (CC BY-SA 4.0)', page: 'https://commons.wikimedia.org/wiki/File:Parque_Augusta_(2017)_02.jpg' },
      { src: C('augusta-1'), credit: 'Foto: Sturm (CC BY-SA 4.0)', page: 'https://commons.wikimedia.org/wiki/File:Parque_Augusta_(2017)_03.jpg' }
    ],
    'att-museu-futebol': [
      { src: IMG.museu_futebol, credit: 'Foto: Paula Marina Castro (CC BY-SA 2.0)', page: 'https://commons.wikimedia.org/wiki/File:Est%C3%A1dio_Municipal_Paulo_Machado_de_Carvalho.jpg' },
      { src: C('museu-futebol-1'), credit: 'Foto: Adauto Neto (CC BY 2.0)', page: 'https://commons.wikimedia.org/wiki/File:Pel%C3%A9_10,_Museu_do_futebol,_Pacaembu_(6070080673).jpg' },
      { src: C('museu-futebol-2'), credit: 'Foto: Beraldo Leal (CC BY 2.0)', page: 'https://commons.wikimedia.org/wiki/File:Museu_do_Futebol_(3847426460).jpg' }
    ],
    'att-patio-higienopolis': [
      { src: IMG.patio_higienopolis, credit: 'Foto: Jose Reynaldo da Fonseca (CC BY-SA 3.0)', page: 'https://commons.wikimedia.org/wiki/File:Shopping_Higien%C3%B3polis_070912_REFON_1.JPG' },
      { src: C('patio-higienopolis-1'), credit: 'Foto: Mike Peel (CC BY-SA 4.0)', page: 'https://commons.wikimedia.org/wiki/File:Christmas_tree_at_Shopping_P%C3%A1tio_Higien%C3%B3polis_2018_01.jpg' },
      { src: C('patio-higienopolis-2'), credit: 'Foto: Jose Reynaldo da Fonseca (CC BY-SA 3.0)', page: 'https://commons.wikimedia.org/wiki/File:Shopping_Higien%C3%B3polis_070912_REFON_7.JPG' }
    ],
    'att-trianon': [
      { src: IMG.trianon, credit: 'Foto: Wikimedia Commons (ver fonte)', page: 'https://commons.wikimedia.org/wiki/File:Jardim_Paulista_e_Cerqueira.jpg' },
      { src: C('trianon-1'), credit: 'Foto: Lukaaz (CC BY-SA 3.0)', page: 'https://commons.wikimedia.org/wiki/File:Parque_Trianon_em_S%C3%A3o_Paulo.JPG' },
      { src: C('trianon-2'), credit: 'Foto: Daderot (CC0)', page: 'https://commons.wikimedia.org/wiki/File:Parque_Trianon_-_S%C3%A3o_Paulo,_Brazil_-_DSC07131.JPG' }
    ],
    'att-masp': [
      { src: IMG.masp, credit: 'Foto: ProtoplasmaKid (CC BY-SA 4.0)', page: 'https://commons.wikimedia.org/wiki/File:Vista_a%C3%A9rea_de_la_Avenida_Paulista_de_S%C3%A3o_Paulo_05.jpg' },
      { src: C('masp-1'), credit: 'Foto: Wilfredo Rodríguez (CC0)', page: 'https://commons.wikimedia.org/wiki/File:MASP_Brazil.jpg' },
      { src: C('masp-2'), credit: 'Foto: ProtoplasmaKid (CC BY-SA 4.0)', page: 'https://commons.wikimedia.org/wiki/File:Estaci%C3%B3n_Trianon_Masp_del_Metro_de_S%C3%A3o_Paulo_01.jpg' }
    ],
    'att-cidade-matarazzo': [
      { src: IMG.matarazzo, credit: 'Foto: Pedu0303 (CC0)', page: 'https://commons.wikimedia.org/wiki/File:Cidade_Matarazzo_2025.jpg' }
    ],
    'att-casa-das-rosas': [
      { src: IMG.casa_das_rosas, credit: 'Foto: Delma Paz (CC BY 2.0)', page: 'https://commons.wikimedia.org/wiki/File:CasaDasRosas.jpg' },
      { src: C('casa-das-rosas-1'), credit: 'Foto: Wilfredo Rodríguez (CC0)', page: 'https://commons.wikimedia.org/wiki/File:Casa_das_Rosas_023.jpg' },
      { src: C('casa-das-rosas-2'), credit: 'Foto: Boaventuravinicius (CC BY-SA 4.0)', page: 'https://commons.wikimedia.org/wiki/File:Casa_das_Rosas_na_Avenida_Paulista.jpg' }
    ],
    'att-japan-house': [
      { src: IMG.japan_house, credit: 'Foto: Rodrigo Tetsuo Argenton (CC BY-SA 4.0)', page: 'https://commons.wikimedia.org/wiki/File:Japan_House_(4).jpg' }
    ],
    'att-itau-cultural': [
      { src: IMG.itau_cultural, credit: 'Foto: Mike Peel (CC BY-SA 4.0)', page: 'https://commons.wikimedia.org/wiki/File:At_Paulista_Avenue,_S%C3%A3o_Paulo,_Brazil_2018_081.jpg' },
      { src: C('itau-cultural-1'), credit: 'Foto: Dornicke (CC BY-SA 4.0)', page: 'https://commons.wikimedia.org/wiki/File:Ita%C3%BA_Cultural_01.JPG' },
      { src: C('itau-cultural-2'), credit: 'Foto: Wilfredo Rodríguez (domínio público)', page: 'https://commons.wikimedia.org/wiki/File:Ita%C3%BA_Cultural,_Avenida_Paulista,_Brazil.jpg' }
    ],
    'att-sesc-paulista': [
      { src: IMG.sesc_paulista, credit: 'Foto: Rodrigo Argenton (CC BY-SA 4.0)', page: 'https://commons.wikimedia.org/wiki/File:Sesc_Avenida_Paulista_(18).jpg' },
      { src: C('sesc-paulista-1'), credit: 'Foto: Boaventuravinicius (CC BY-SA 4.0)', page: 'https://commons.wikimedia.org/wiki/File:SESC_Avenida_Paulista_em_2024.jpg' },
      { src: C('sesc-paulista-2'), credit: 'Foto: Rodrigo Tetsuo Argenton (CC BY-SA 4.0)', page: 'https://commons.wikimedia.org/wiki/File:Vista_da_Avenida_Paulista_-_Sesc_Avenida_Paulista_por_Rodrigo_Tetsuo_Argenton_(1).jpg' }
    ],
    'att-copan': [
      { src: IMG.copan, credit: 'Foto: Silvio Tanaka (CC BY 2.0)', page: 'https://commons.wikimedia.org/wiki/File:Copan_ST.jpg' },
      { src: C('copan-1'), credit: 'Foto: Dornicke (domínio público)', page: 'https://commons.wikimedia.org/wiki/File:Edif%C3%ADcio_Copan,_SP.jpg' },
      { src: C('copan-2'), credit: 'Foto: José Eduardo Deboni (CC BY 2.0)', page: 'https://commons.wikimedia.org/wiki/File:Edif%C3%ADcio_Copan,_S%C3%A3o_Paulo,_2008.jpg' }
    ],
    'att-galeria-rock': [
      { src: IMG.galeria_rock, credit: 'Foto: MariliaKaz (CC BY-SA 4.0)', page: 'https://commons.wikimedia.org/wiki/File:Shopping_Center_Grandes_Galerias_-_Galeria_do_Rock_3.jpg' },
      { src: C('galeria-rock-1'), credit: 'Foto: Eli Kazuyuki Hayasaka (CC BY-SA 2.0)', page: 'https://commons.wikimedia.org/wiki/File:Galeria_do_Rock_e_Galeria_Olido_(5539613657).jpg' },
      { src: C('galeria-rock-2'), credit: 'Foto: Enio Prado (CC BY-SA 2.0)', page: 'https://commons.wikimedia.org/wiki/File:Galeria_do_Rock_em_S%C3%A3o_Paulo_-_SP_(48769411477).jpg' }
    ],
    'att-mercado-municipal': [
      { src: IMG.mercado_municipal, credit: 'Foto: MTur Destinos (domínio público)', page: 'https://commons.wikimedia.org/wiki/File:ROGERIOCASSIMIRO_MERCADOMUNICIPAL_SAOPAULO_SP_(40066551745).jpg' },
      { src: C('mercado-1'), credit: 'Foto: Wilfredo Rodríguez (CC BY-SA 4.0)', page: 'https://commons.wikimedia.org/wiki/File:Municipal_Market_of_S%C3%A3o_Paulo_city.jpg' },
      { src: C('mercado-2'), credit: 'Foto: Wilfredo Rodríguez (CC BY-SA 4.0)', page: 'https://commons.wikimedia.org/wiki/File:Embutidos_en_una_carniceria_del_Mercado_Municipal_de_Sao_Paulo.jpg' }
    ],
    'att-mosteiro-sao-bento': [
      { src: IMG.mosteiro_sao_bento, credit: 'Foto: Maik Pereira (CC BY 2.0)', page: 'https://commons.wikimedia.org/wiki/File:MosteiroSBento-SP.jpg' },
      { src: C('mosteiro-1'), credit: 'Foto: Wilfredo Rodríguez (CC BY-SA 4.0)', page: 'https://commons.wikimedia.org/wiki/File:Sanctuary_of_the_Mosteiro_de_Sao_Bento.jpg' },
      { src: C('mosteiro-2'), credit: 'Foto: Wilfredo Rodríguez (CC BY-SA 4.0)', page: 'https://commons.wikimedia.org/wiki/File:Choir_and_apse_of_the_Mosteiro_de_Sao_Bento.jpg' }
    ],
    'att-catedral-se': [
      { src: IMG.catedral_se, credit: 'Foto: Webysther Nunes (CC BY-SA 4.0)', page: 'https://commons.wikimedia.org/wiki/File:Webysther_20190306142509_-_Catedral_Metropolitana_de_S%C3%A3o_Paulo.jpg' },
      { src: C('catedral-se-1'), credit: 'Foto: Wilfredo Rodríguez (CC0)', page: 'https://commons.wikimedia.org/wiki/File:Catedral_da_S%C3%A9,_S%C3%A3o_Paulo,_Brazil.jpg' },
      { src: C('catedral-se-2'), credit: 'Foto: Wilfredo Rodríguez (CC0)', page: 'https://commons.wikimedia.org/wiki/File:Catedral_da_S%C3%A9_em_S%C3%A3o_Paulo.jpg' }
    ],
    'att-liberdade': [
      { src: IMG.liberdade, credit: 'Foto: Rodrigo C Braga (domínio público)', page: 'https://commons.wikimedia.org/wiki/File:Liberdade.png' },
      { src: C('liberdade-1'), credit: 'Foto: Dornicke (CC BY-SA 4.0)', page: 'https://commons.wikimedia.org/wiki/File:Liberdade,_S%C3%A3o_Paulo_01.jpg' },
      { src: C('liberdade-2'), credit: 'Foto: Dornicke (CC BY-SA 4.0)', page: 'https://commons.wikimedia.org/wiki/File:Liberdade,_S%C3%A3o_Paulo_02.jpg' }
    ],
    'att-farol-santander': [
      { src: IMG.farol_santander, credit: 'Foto: Donatas Dabravolskas (CC BY-SA 4.0)', page: 'https://commons.wikimedia.org/wiki/File:Altino_Arantes_and_Others_2.jpg' },
      { src: C('farol-1'), credit: 'Foto: Dornicke (domínio público)', page: 'https://commons.wikimedia.org/wiki/File:Altino_Arantes_Building.jpg' },
      { src: C('farol-2'), credit: 'Foto: Webysther Nunes (CC BY-SA 4.0)', page: 'https://commons.wikimedia.org/wiki/File:Webysther_20190306142802_-_Edif%C3%ADcio_Altino_Arantes.jpg' }
    ],
    'att-ibirapuera': [
      { src: IMG.ibirapuera, credit: 'Foto: Fernando Stankuns (CC BY-SA 4.0)', page: 'https://commons.wikimedia.org/wiki/File:Parque_do_ibirapuera_visto_do_c%C3%A9u.jpg' },
      { src: C('ibirapuera-1'), credit: 'Foto: Wilfredo Rodríguez (CC0)', page: 'https://commons.wikimedia.org/wiki/File:Ibirapuera_Park_in_S%C3%A3o_Paulo.jpg' },
      { src: C('ibirapuera-2'), credit: 'Foto: Wilfredo Rodríguez (CC0)', page: 'https://commons.wikimedia.org/wiki/File:Panoramic_view_of_Ibirapuera_Park,_S%C3%A3o_Paulo,_Brazil.jpg' }
    ],
    'att-mac-usp': [
      { src: IMG.mac_usp, credit: 'Foto: Beatrizberto (CC BY-SA 4.0)', page: 'https://commons.wikimedia.org/wiki/File:Fachada-mac-usp.jpg' },
      { src: C('mac-usp-1'), credit: 'Foto: Stella Dauer (CC BY-SA 2.0)', page: 'https://commons.wikimedia.org/wiki/File:MAC-USP,_exposi%C3%A7%C3%A3o_1.jpg' },
      { src: C('mac-usp-2'), credit: 'Foto: RPFigueiredo (CC BY-SA 3.0)', page: 'https://commons.wikimedia.org/wiki/File:Niemeyer_MAC_USP.JPG' }
    ],
    'att-jardim-botanico': [
      { src: IMG.jardim_botanico, credit: 'Foto: Governo do Estado de São Paulo (CC BY 2.0)', page: 'https://commons.wikimedia.org/wiki/File:Imagens_da_Cidade_de_S%C3%A3o_Paulo_e_Zool%C3%B3gico_da_Capital_Paulista._(32538300477).jpg' },
      { src: C('jardim-botanico-1'), credit: 'Foto: Wilfredo Rodríguez (CC BY-SA 4.0)', page: 'https://commons.wikimedia.org/wiki/File:Museu_Bot%C3%A2nico_Dr._Jo%C3%A3o_Barbosa_Rodrigues,_Jardim_Bot%C3%A2nico_de_S%C3%A3o_Paulo.jpg' },
      { src: C('jardim-botanico-2'), credit: 'Foto: Wilfredo Rodríguez (CC BY-SA 4.0)', page: 'https://commons.wikimedia.org/wiki/File:Paseo_cubierto_con_bancos_en_el_Jardim_Botanico_de_Sao_Paulo.jpg' }
    ],
    'att-zoo-sp': [
      { src: C('zoo-1'), credit: 'Foto: Wilfredo Rodríguez (CC0)', page: 'https://commons.wikimedia.org/wiki/File:Phoenicopterus_ruber_in_S%C3%A3o_Paulo_Zoo.jpg' },
      { src: C('zoo-2'), credit: 'Foto: Wilfredo Rodríguez (CC0)', page: 'https://commons.wikimedia.org/wiki/File:Flamenco_in_S%C3%A3o_Paulo_Zoo_05.jpg' }
    ],
    'att-museu-ipiranga': [
      { src: IMG.parque_independencia, credit: 'Foto: Webysther (CC BY-SA 4.0)', page: 'https://commons.wikimedia.org/wiki/File:Webysther_20190304150755_-_Parque_da_Independ%C3%AAncia.jpg' },
      { src: C('ipiranga-1'), credit: 'Foto: Mike Peel (CC BY-SA 4.0)', page: 'https://commons.wikimedia.org/wiki/File:Museu_do_Ipiranga_2018_001.jpg' },
      { src: C('ipiranga-2'), credit: 'Foto: Nicola Rago Jr (CC BY-SA 4.0)', page: 'https://commons.wikimedia.org/wiki/File:Parque_da_Independ%C3%AAncia_e_fonte.jpg' },
      { src: C('ipiranga-3'), credit: 'Foto: RenataCanuto (CC BY-SA 4.0)', page: 'https://commons.wikimedia.org/wiki/File:Jardim_Parque_da_Independ%C3%AAncia,_S%C3%A3o_Paulo_-_SP.jpg' }
    ],
    'att-passeio-consolacao': [
      { src: IMG.rua_augusta, credit: 'Foto: FrancisW (CC BY-SA 3.0)', page: 'https://commons.wikimedia.org/wiki/File:Rua_Augusta_esq_Luis_Coelho.jpg' },
      { src: C('consolacao-1'), credit: 'Foto: Vinicius Reis (CC BY-SA 4.0)', page: 'https://commons.wikimedia.org/wiki/File:Rua_Augusta_Consola%C3%A7%C3%A3o.jpg' },
      { src: C('consolacao-2'), credit: 'Foto: Wilfredo Rodríguez (CC0)', page: 'https://commons.wikimedia.org/wiki/File:Rua_Augusta,_Sao_Paulo_city.jpg' }
    ]
  };

  // ATRAÇÕES ------------------------------------------------------
  // status: 'suggested' (sugerido) | 'optional' (opcional) | 'alternative' (alternativa)
  const ATTRACTIONS = {
    'att-hotel': {
      name: 'Hotel — Rua Martinho Prado, 173',
      category: 'Hospedagem (confirmado)',
      address: 'Rua Martinho Prado, 173, Consolação, São Paulo',
      lat: -23.550503, lon: -46.646139,
      desc: 'Nossa base nos cinco dias, a poucos minutos a pé da Praça Roosevelt e da Rua Augusta, na região da Consolação/Bela Vista.',
      marker: 'hotel', status: 'confirmed', noSeq: true
    },
    'att-praca-roosevelt': {
      name: 'Praça Roosevelt',
      category: 'Praça urbana',
      address: 'Praça Franklin Roosevelt, República',
      lat: -23.5486947, lon: -46.6467813,
      desc: 'Praça revitalizada no coração do centro, com quiosques, feiras e uma cena urbana vibrante. Um bom primeiro mergulho na cidade.',
      photo: IMG.praca_roosevelt, marker: 'attraction', status: 'suggested'
    },
    'att-parque-augusta': {
      name: 'Parque Augusta',
      category: 'Parque',
      address: 'Rua Gonçalves Ledo, esquina com Rua Caçapava, Consolação',
      lat: -23.5499266, lon: -46.6491567,
      desc: 'Parque novo e arborizado entre a Consolação e a Bela Vista — Gramado Espalha-Vereda e Jardim Eva Lívia. Ótimo para uma caminhada leve no dia da chegada.',
      photo: IMG.parque_augusta, marker: 'attraction', status: 'suggested'
    },
    'att-museu-futebol': {
      name: 'Museu do Futebol',
      category: 'Museu',
      address: 'Praça Charles Miller, s/n — Estádio do Pacaembu',
      lat: -23.5474227, lon: -46.6654699,
      desc: 'Dentro do Estádio do Pacaembu, conta a história do futebol e da cultura brasileira com instalações interativas.',
      photo: IMG.museu_futebol, marker: 'attraction', status: 'suggested',
      website: 'https://museudofutebol.org.br/',
      hours: 'Terça a domingo, 9h às 18h (entrada até 17h) — aberto no sábado 26/12. Confirmar horário especial de dezembro.',
      note: 'Parada do fim de tarde do dia 26, entre o Parque Augusta e o Pátio Higienópolis.'
    },
    'att-patio-higienopolis': {
      name: 'Shopping Pátio Higienópolis',
      category: 'Shopping e gastronomia',
      address: 'Av. Higienópolis, 618, Consolação',
      lat: -23.5421237, lon: -46.6573929,
      desc: 'Shopping de porte médio com cafés, lojas e boas opções de comida — um plano tranquilo e coberto (útil em dia de calor ou chuva).',
      photo: IMG.patio_higienopolis, marker: 'attraction', status: 'suggested',
      website: 'https://www.patiohigienopolis.com.br/',
      hours: 'Lojas de segunda a sábado, 10h às 22h; alimentação a partir das 11h. Confirmar horário especial de dezembro.',
      note: 'Última parada do dia 26 — e o jantar pode ser aqui mesmo, nas opções de praça de alimentação e restaurantes do shopping.'
    },
    'att-trianon': {
      name: 'Parque Trianon (Tenente Siqueira Campos)',
      category: 'Parque',
      address: 'Rua Peixoto Gomide, 949 — em frente ao MASP',
      lat: -23.5619581, lon: -46.6585435,
      desc: 'Remanescente de Mata Atlântica em plena Paulista, do outro lado da rua do MASP. Sombra, araucárias e uma pausa perfeita entre museus.',
      photo: IMG.trianon, marker: 'attraction', status: 'suggested'
    },
    'att-masp': {
      name: 'MASP — Museu de Arte de São Paulo',
      category: 'Museu',
      address: 'Av. Paulista, 1578',
      lat: -23.5614984, lon: -46.6559642,
      desc: 'O famoso museu suspenso de Lina Bo Bardi, com um dos maiores acervos de arte ocidental do hemisfério sul.',
      photo: IMG.masp, marker: 'attraction', status: 'optional',
      website: 'https://masp.org.br/',
      hours: 'Fecha às segundas; horários especiais no fim de ano. Consultar masp.org.br antes de ir.',
      note: 'Opcional — visite os espaços culturais que mais interessarem. Aos domingos a Paulista é fechada para carros.'
    },
    'att-cidade-matarazzo': {
      name: 'Cidade Matarazzo',
      category: 'Complexo arquitetônico',
      address: 'Entre a Rua Itapeva e a Av. Paulista, Bela Vista',
      lat: -23.5604063, lon: -46.6527753,
      desc: 'Conjunto de casarões e ruínas industriais restaurados (hoje abriga o Rosewood São Paulo e a capela projetada por Márcio Kogan). Passear pela área é gratuito.',
      photo: IMG.matarazzo, marker: 'attraction', status: 'optional',
      note: 'Opcional — a área aberta pode ser visitada sem consumo.'
    },
    'att-casa-das-rosas': {
      name: 'Casa das Rosas',
      category: 'Casa de cultura',
      address: 'Av. Paulista, 37',
      lat: -23.5710990, lon: -46.6451748,
      desc: 'Casarão dos anos 1920 com jardim projetado por Burle Marx, exposições gratuitas e cafeteria, no trecho da Paulista perto do metrô Brigadeiro.',
      photo: IMG.casa_das_rosas, marker: 'attraction', status: 'optional',
      website: 'https://casadasrosas.org.br/',
      note: 'Opcional — entrada gratuita. Confirmar horário de dezembro no site da Poiesis.'
    },
    'att-japan-house': {
      name: 'Japan House São Paulo',
      category: 'Centro cultural',
      address: 'Av. Paulista, 52, Bela Vista',
      lat: -23.5706639, lon: -46.6446075,
      desc: 'Espaço dedicado ao Japão contemporâneo — exposições, loja, biblioteca e o restaurante Aizomê. Entrada gratuita.',
      photo: IMG.japan_house, marker: 'attraction', status: 'optional',
      website: 'https://japanhousesp.com.br/',
      hours: 'Fecha às segundas. No domingo 27/12 abre normalmente; confirmar programação de dezembro.'
    },
    'att-itau-cultural': {
      name: 'Itaú Cultural',
      category: 'Instituto cultural',
      address: 'Av. Paulista, 149',
      lat: -23.5704483, lon: -46.6460318,
      desc: 'Arte brasileira e exposições interativas (como o rumo do acervo do Arte/Ciência). Entrada gratuita, na esquina da Paulista com a Rua Brigadeiro.',
      photo: IMG.itau_cultural, marker: 'attraction', status: 'optional',
      website: 'https://www.itaucultural.org.br/',
      note: 'Opcional — entrada gratuita.'
    },
    'att-sesc-paulista': {
      name: 'Sesc Avenida Paulista',
      category: 'Centro cultural',
      address: 'Av. Paulista, 119',
      lat: -23.5706535, lon: -46.6456933,
      desc: 'Ocupa o antigo prédio do Santander Cultural: exposições, rooftop com vista, café e programação para toda a família. Entrada gratuita.',
      photo: IMG.sesc_paulista, marker: 'attraction', status: 'optional',
      website: 'https://sescsp.org.br/',
      note: 'Opcional — o terraço no último andar tem uma das melhores vistas gratuitas da avenida.'
    },
    'att-street-food-paulista': {
      name: 'Comida de rua na Paulista',
      category: 'Gastronomia de rua',
      address: 'Calçadas e praças da Avenida Paulista (domingo sem carros)',
      lat: -23.5649, lon: -46.6531,
      desc: 'No domingo, a Paulista vira um grande calçadão. Pelas esquinas: pastel, milho cozido, esfiha, churrasquinho, shawarma e muita infraestrutura de café.',
      marker: 'attraction', status: 'suggested', photo: null,
      note: 'A barraca exata depende do que estiver funcionando no dia — é para circular e escolher na hora.'
    },
    'att-copan': {
      name: 'Edifício Copan',
      category: 'Arquitetura',
      address: 'Av. Ipiranga, 200, República',
      lat: -23.5462, lon: -46.6438,
      desc: 'O gigante ondulado de Oscar Niemeyer — o maior edificio residencial do Brasil. A vista da base, no terraço do Bar da Dona Onça, já vale a visita.',
      photo: IMG.copan, marker: 'attraction', status: 'suggested'
    },
    'att-galeria-rock': {
      name: 'Galeria do Rock',
      category: 'Galeria comercial',
      address: 'Av. São João, 439, República',
      lat: -23.5437184, lon: -46.6387342,
      desc: 'Ícone da cultura alternativa paulistana: cinco andares de lojas de discos, camisetas, tatuagem e cultura pop. Ideal para comprar lembranças diferentes.',
      photo: IMG.galeria_rock, marker: 'attraction', status: 'suggested'
    },
    'att-mercado-municipal': {
      name: 'Mercado Municipal (Mercadão)',
      category: 'Mercado e gastronomia',
      address: 'Rua da Cantareira, 306, Sé',
      lat: -23.5417332, lon: -46.6295244,
      desc: 'O grande mercado da cidade, com vitrais gigantes, barracas de frutas e os famosos sanduíches de mortadela e pastéis de bacalhau. Funciona também como destino de almoço.',
      photo: IMG.mercado_municipal, marker: 'attraction', status: 'suggested',
      hours: 'Segunda a sábado, 6h às 18h (aberto na segunda 28/12).'
    },
    'att-mosteiro-sao-bento': {
      name: 'Mosteiro de São Bento',
      category: 'Mosteiro e arquitetura',
      address: 'Largo de São Bento, s/n, Centro',
      lat: -23.5457035, lon: -46.6354216,
      desc: 'Basílica de 1914 com vitrais e missas com canto gregoriano — um dos espaços mais imponentes do centro. A loja do mosteiro vende pães e doces feitos pelos monges.',
      photo: IMG.mosteiro_sao_bento, marker: 'attraction', status: 'suggested',
      note: 'Verificar horários de visitação e missas para 28/12 (período de festas).'
    },
    'att-catedral-se': {
      name: 'Catedral da Sé',
      category: 'Catedral',
      address: 'Praça da Sé, s/n, Sé',
      lat: -23.5512688, lon: -46.6343705,
      desc: 'A catedral neogótica da cidade, com vitrais enormes e um cripta arqueológica. O marco zero de São Paulo fica na praça.',
      photo: IMG.catedral_se, marker: 'attraction', status: 'suggested'
    },
    'att-liberdade': {
      name: 'Bairro da Liberdade',
      category: 'Bairro',
      address: 'Praça da Liberdade e Rua Galvão Bueno, Liberdade',
      lat: -23.5549740, lon: -46.6354952,
      desc: 'O bairro japonês da cidade: lojas, mercadinhos, lanternas vermelhas,street food e sobremesas. Segunda-feira é o dia mais tranquilo — algumas lojas fecham, mas os restaurantes principais abrem.',
      photo: IMG.liberdade, marker: 'attraction', status: 'suggested',
      note: 'Feiras e bazares movimentam mais aos fins de semana; na segunda, o bairro fica mais calmo.'
    },
    'att-farol-santander': {
      name: 'Farol Santander (Altino Arantes)',
      category: 'Mirante e centro cultural',
      address: 'Rua João Brícola, 24, Centro',
      lat: -23.5474, lon: -46.6368,
      desc: 'O antigo edifício do Banespa, com mirante no topo e vista de 360° de São Paulo.',
      photo: IMG.farol_santander, marker: 'alternative', status: 'alternative',
      website: 'https://www.farolsantander.com.br/',
      note: 'No dia 28/12 o plano é apenas PASSAR por ele (exterior): geralmente fecha às segundas — e o dia 28 é segunda. Se o grupo quiser subir ao mirante, remarque para outro dia.'
    },
    'att-ibirapuera': {
      name: 'Parque Ibirapuera',
      category: 'Parque',
      address: 'Av. Pedro Álvares Cabral (Portão 3), Vila Mariana/Moema',
      lat: -23.5877126, lon: -46.6585214,
      desc: 'O parque mais famoso da cidade: lagos, jardins, arquitetura de Niemeyer, museus e espaço de sobra para caminhar ou pedalar.',
      photo: IMG.ibirapuera, marker: 'attraction', status: 'suggested'
    },
    'att-mac-usp': {
      name: 'MAC USP — Museu de Arte Contemporânea',
      category: 'Museu',
      address: 'Av. Pedro Álvares Cabral, 1301 (dentro do Ibirapuera)',
      lat: -23.5864, lon: -46.6592,
      desc: 'Museu gratuito com grande coleção de arte moderna e contemporânea, num prédio de Niemeyer. Do terraço dá para ver o parque inteiro.',
      photo: IMG.mac_usp, marker: 'attraction', status: 'suggested',
      website: 'https://mac.usp.br/',
      hours: 'Fecha às segundas. Na terça 29/12 deve abrir; conferir mac.usp.br.'
    },
    'att-jardim-botanico': {
      name: 'Jardim Botânico de São Paulo',
      category: 'Parque botânico',
      address: 'Av. Miguel Estéfano, 3031, Água Funda (zona sul)',
      lat: -23.6386, lon: -46.6231,
      desc: 'Mata atlântica preservada com lagos, trilhas de madeira e estufa de plantas. Saída mais silenciosa e contemplativa. Do lado ficam o Zoológico de São Paulo e o Parque do Estado — dá para combinar no mesmo passeio.',
      photo: IMG.jardim_botanico, marker: 'attraction', status: 'suggested',
      website: 'https://jardimbotanico.com.br/',
      note: 'Zona sul — ≈ 40–50 min de carro/táxi do hotel. Abre todos os dias: seg a sex das 9h às 17h (entrada até 16h), fim de semana das 9h às 18h. Ingresso necessário.'
    },
    'att-zoo-sp': {
      name: 'Zoológico de São Paulo',
      category: 'Zoológico (opcional, perto do Jardim Botânico)',
      address: 'Av. Miguel Estéfano, 4241, Água Funda (ao lado do Jardim Botânico)',
      lat: -23.6526887, lon: -46.6163908,
      desc: 'Um dos maiores zoológicos do Brasil, a poucos minutos do Jardim Botânico — opção "ao redor" se o grupo quiser esticar o dia na zona sul.',
      photo: null, marker: 'attraction', status: 'optional',
      website: 'https://zoologico.com.br/',
      note: 'Opcional — ingresso à parte. Confirmar horário e preços no site oficial (zoologico.com.br) para 29/12.'
    },
    'att-museu-ipiranga': {
      name: 'Museu do Ipiranga + Parque da Independência',
      category: 'Museu histórico e parque',
      address: 'Parque da Independência, s/n (Av. Nazaré), Ipiranga',
      lat: -23.5855814, lon: -46.6097157,
      desc: 'O museu reaberto em 2022 após restauração, com a grande exposição histórica de São Paulo, e os jardins do Parque da Independência ao redor — caminhada entre o Monumento à Independência e o casarão. Museu e parque são a mesma visita, no mesmo lugar.',
      photo: IMG.parque_independencia, marker: 'attraction', status: 'suggested',
      website: 'https://museu.usp.br/',
      note: 'Confirmar ingressos e horários de dezembro (museu.usp.br). Jardins do parque: entrada gratuita.'
    },
    'att-passeio-consolacao': {
      name: 'Caminhada pela Consolação e Rua Augusta',
      category: 'Bairro / caminhada',
      address: 'Rua Augusta entre a Av. Paulista e a Praça Roosevelt, Consolação',
      lat: -23.5532238, lon: -46.6550407,
      desc: 'No último dia, um passeio sem pressa pelo nosso quarteirão: cafés, lojas independentes, grafites e as vitrines da Augusta.',
      photo: IMG.rua_augusta, marker: 'attraction', status: 'suggested'
    }
  };

  // Anexa os carrosséis às atrações
  Object.keys(PHOTOS).forEach((id) => {
    if (ATTRACTIONS[id]) ATTRACTIONS[id].photos = PHOTOS[id];
  });

  // RESTAURANTES --------------------------------------------------
  // price: '$' econômico | '$$' intermediário | '$$$' alto | '$$$$' sofisticado
  const RESTAURANTS = {
    'rest-forno': {
      name: 'Fôrno',
      cuisine: 'Sanduicharia e pizzaria contemporânea',
      price: '$$', priceRange: '≈ R$ 40–80 por pessoa (estimativa de guiás, 2024–2025)',
      address: 'Rua Cunha Horta, 70, Vila Buarque/Consolação',
      neighborhood: 'Vila Buarque (perto do Pátio Higienópolis)',
      lat: -23.5461343, lon: -46.6486781,
      days: ['d1', 'd5'],
      fit: {
        d1: 'A poucos minutos do Pátio Higienópolis e do hotel — bom para um almoço ou jantar casual no dia de chegada.',
        d5: 'Perto do hotel para uma refeição simples antes da viagem de volta.'
      },
      desc: 'Casa descolada no centro novo famosa pelo sanduíche de pastrami (eleito o melhor de SP em 2023) e pizzas criativas.',
      website: 'https://www.fornosp.com.br/',
      hours: 'Verificar horário de 26/12 (período de festas).',
      photo: null, ph: 'ph-sand'
    },
    'rest-estadao': {
      name: 'Bar e Lanches Estadão',
      cuisine: 'Lanchonete tradicional (sanduíches)',
      price: '$', priceRange: 'R$ 36–70 por pessoa (VEJA SP, 2025)',
      address: 'Viaduto Nove de Julho, 193, República',
      neighborhood: 'República / Vale do Anhangabaú',
      lat: -23.5487497, lon: -46.6426322,
      days: ['d1', 'd3'],
      fit: {
        d1: 'Clássico absoluto de São Paulo, aberto 24 horas, a 10 min a pé da Praça Roosevelt.',
        d3: 'No circuito do centro histórico — pernil no pão francês entre uma atração e outra.'
      },
      desc: 'Funcionando desde 1968, 24h por dia, é a casa do sanduíche de pernil mais famoso da cidade. Atendimento em balcão, sem firulas.',
      website: 'http://www.estadaolanches.com.br/',
      hours: 'Abre todos os dias, 24h (inclusive feriados, historicamente).',
      photo: null, ph: 'ph-terra'
    },
    'rest-sukiya': {
      name: 'Sukiya Augusta',
      cuisine: 'Japonês — fast food (gyudon)',
      price: '$', priceRange: 'R$ 15–35 por pessoa (estimativa de cardápio, 2025)',
      address: 'Rua Augusta, 974, Consolação',
      neighborhood: 'Consolação (perto do hotel)',
      lat: -23.5532238, lon: -46.6550407,
      days: ['d1', 'd5'],
      fit: {
        d1: 'Opção rápida e barata a 5 minutos do hotel, para o dia de chegada sem cerimônia.',
        d5: 'Aberto 24h — funciona para um café da manhã diferente ou lanche antes de sair.'
      },
      desc: 'Rede japonesa de gyudon (tigeladas de carne) com unidade na Augusta que funciona 24 horas. Simples, rápido e econômico.',
      website: 'https://www.sukiya-brasil.com/store/',
      hours: 'Unidade Augusta: 24 horas (segundo site oficial e guias, 2025).',
      photo: null, ph: 'ph-sea'
    },
    'rest-gato-que-ri': {
      name: 'O Gato Que Ri',
      cuisine: 'Cantina italiana tradicional',
      price: '$$', priceRange: '≈ R$ 60–100 por pessoa (estimativa de guias, 2025)',
      address: 'Largo do Arouche, 37/41, República',
      neighborhood: 'República / Vila Buarque (a ~10 min a pé da Praça Roosevelt)',
      lat: -23.5413785, lon: -46.6446625,
      days: ['d1'],
      fit: {
        d1: 'ALMOÇO COM MEU PAI no dia 26 — cantina clássica do Largo do Arouche, a caminho da Praça Roosevelt (a tarde do dia 26 começa logo ali).'
      },
      desc: 'Cantina tradicional italiana do Largo do Arouche, famosa pelo steak frites com batata palha e pelo clima de restaurante antigo. Escolhido para o almoço com meu pai.',
      website: 'https://www.ogatoqueri.com.br/',
      hours: 'Abre ao meio-dia; Tel.: (11) 3331-0089.',
      photo: null, ph: 'ph-terra'
    },
    'rest-jardim-napoli': {
      name: 'Jardim de Napoli',
      cuisine: 'Cantina italiana tradicional',
      price: '$$', priceRange: '≈ R$ 70–120 por pessoa (estimativa de guias, 2024)',
      address: 'Rua Doutor Martinico Prado, 463, Santa Cecília',
      neighborhood: 'Vila Buarque / Santa Cecília (perto do Pátio Higienópolis)',
      lat: null, lon: null, unmapped: true,
      days: ['d1'],
      fit: {
        d1: 'Cantina de polpettone famosa na Vila Buarque, a poucos minutos de carro do hotel — tradicional e sem cerimônia. (Endereço verificado; posição exata no mapa a confirmar.)'
      },
      desc: 'Cantina de família no estilo antigo, famosa pelo polpettone ao molho. Mesas simples e porções generosas.',
      website: null,
      hours: 'Não confirmado para 26/12 (período de festas) — ligar antes: (11) 3666-3022.'
    },
    'rest-esther-rooftop': {
      name: 'Esther Rooftop',
      cuisine: 'Brasileira contemporânea, bar de cobertura',
      price: '$$$', priceRange: '≈ R$ 120–200 por pessoa (estimativa de guias, 2025)',
      address: 'Edifício Esther, Rua Basílio da Gama, 29, República',
      neighborhood: 'República (em frente à Praça Roosevelt)',
      lat: -23.5447881, lon: -46.6428023,
      days: ['d1'],
      fit: {
        d1: 'Na cobertura do Edifício Esther de 1938, virado para a Praça Roosevelt — a opção mais especial do dia 26, com vista do centro.'
      },
      desc: 'Restaurante e bar na cobertura de um marco modernista da cidade, com cardápio brasileiro contemporâneo. Premiado pelo guia VEJA SP Comer & Beber.',
      website: 'https://estherrooftop.com.br/',
      hours: 'Verificar horário de 26/12 no site oficial (período de festas).',
      photo: IMG.ed_esther
    },
    'rest-piolin': {
      name: 'Cantina e Pizzaria Piolin',
      cuisine: 'Cantina italiana e pizzaria',
      price: '$$', priceRange: '≈ R$ 60–110 por pessoa (estimativa de guias, 2025)',
      address: 'Rua Augusta, 311, Consolação',
      neighborhood: 'Consolação (perto da Praça Roosevelt)',
      lat: -23.5510136, lon: -46.6490556,
      days: ['d2'],
      fit: {
        d2: 'Cantina tradicional a caminho da Paulista — massas, à la carte e rodízio, num clima de casa de família.'
      },
      desc: 'Mais de 40 anos de tradição perto da Praça Roosevelt (também conhecida como Cantina D\'Amico Piolin). Massas e pizzas à moda antiga.',
      website: 'http://www.cantinaepizzariapiolin.com.br/',
      hours: 'Fechada pela manhã; almoço a partir de 12h. Verificar 27/12 (domingo).',
      photo: null, ph: 'ph-terra'
    },
    'rest-baianeira': {
      name: 'A Baianeira (MASP)',
      cuisine: 'Brasileira contemporânea',
      price: '$$$', priceRange: '≈ R$ 120–220 por pessoa (estimativa, 2025)',
      address: 'MASP — Av. Paulista, 1578',
      neighborhood: 'Bela Vista',
      lat: -23.5614984, lon: -46.6559642,
      days: ['d2'],
      fit: {
        d2: 'Praticidade máxima se visitarem o MASP: a casa da chef Manuelle Ferraz funcionou no mezanino do museu.'
      },
      desc: 'Cozinha brasileira da chef Manu Ferraz (ex-premiada pelo VEJA Comer & Beber).',
      website: 'https://www.masp.org.br/',
      hours: '',
      unmapped: true,
      photo: null, ph: 'ph-terra'
    },
    'rest-aizome': {
      name: 'Aizomê (Japan House)',
      cuisine: 'Japonesa sofisticada',
      price: '$$$', priceRange: '≈ R$ 120–250 por pessoa (estimativa de guias, 2025)',
      address: 'Japan House — Av. Paulista, 52, 2º andar',
      neighborhood: 'Bela Vista',
      lat: -23.5706639, lon: -46.6446075,
      days: ['d2'],
      fit: {
        d2: 'A experiência gastronômica mais refinada da avenida, dentro da Japan House — combina com a visita ao centro cultural.'
      },
      desc: 'Restaurante da chef Telma Shiraishi, referência da culinária japonesa no Brasil, com omakase de oreizaki e sobremesas japonesas delicadas.',
      website: 'https://japanhousesp.com.br/restaurant-aizome/',
      hours: 'Terça a domingo (fecha às segundas). Confirmar horário do almoço de domingo 27/12.',
      photo: null, ph: 'ph-sea'
    },
    'rest-riviera': {
      name: 'Riviera Bar',
      cuisine: 'Bar tradicional, cozinha de bar',
      price: '$$', priceRange: '≈ R$ 60–110 por pessoa (estimativa, 2025)',
      address: 'Av. Paulista, 2584, esquina com a Rua da Consolação',
      neighborhood: 'Consolação',
      lat: -23.5551465, lon: -46.6631513,
      days: ['d2'],
      fit: {
        d2: 'Do outro lado do roteiro do dia, na esquina mais famosa da cidade — bom para pausa com história (76 anos).'
      },
      desc: 'Ícone boêmio da Paulista desde 1949, aberto 24 horas. Petiscos, chop e muito movimento de gente e de história.',
      website: 'https://www.rivierabarerestaurante.com.br/',
      hours: 'Aberto 24 horas por dia, todos os dias (site oficial).',
      photo: null, ph: 'ph-terra'
    },
    'rest-bella-paulista': {
      name: 'Bella Paulista',
      cuisine: 'Padaria e restaurante 24h',
      price: '$', priceRange: 'R$ 25–60 por pessoa (estimativa, 2025)',
      address: 'Rua Haddock Lobo, 354, Cerqueira César',
      neighborhood: 'Consolação (entre a Paulista e a Augusta)',
      lat: -23.5562001, lon: -46.6600643,
      days: ['d2', 'd5'],
      fit: {
        d2: 'Padaria 24h prática para lanche, café ou refeição informal a qualquer hora.',
        d5: 'Café da manhã garantido no último dia, a 15 min a pé do hotel, sem depender de horário.'
      },
      desc: 'Padaria grande e movimentada com buffet de café da manhã, pães na chapa, lanches e pratos rápidos — funciona 24 horas.',
      website: 'https://padariabellapaulista.com.br/',
      hours: 'Aberta 24 horas (site oficial e guias, 2025).',
      photo: null, ph: 'ph-sand'
    },
    'rest-mancini': {
      name: 'Famiglia Mancini Trattoria',
      cuisine: 'Trattoria italiana tradicional',
      price: '$$$', priceRange: '≈ R$ 100–200 por pessoa (guias e relatos, 2024–2025)',
      address: 'Rua Avanhandava, 81, Bela Vista',
      neighborhood: 'Bela Vista (Bixiga), a 10 min a pé do Copan',
      lat: -23.5503688, lon: -46.6451046,
      days: ['d3'],
      fit: {
        d3: 'Na Rua Avanhandava, charmosa e a poucos passos do Copan — a experiência de cantina mais elaborada do roteiro.'
      },
      desc: 'Trattoria famosa por porções gigantes (um prato serve bem duas pessoas), antepastos incluídos e clima de cantina antiga. Chegue com fome e tempo.',
      website: 'https://www.famigliamancini.com.br/',
      hours: 'Almoço e jantar; confirmar funcionamento na segunda 28/12 e no período de festas.',
      photo: null, ph: 'ph-terra'
    },
    'rest-dona-onca': {
      name: 'Bar da Dona Onça',
      cuisine: 'Brasileira / cozinha de bar',
      price: '$$', priceRange: '≈ R$ 70–120 por pessoa (estimativa de guias, 2024)',
      address: 'Av. Ipiranga, 200 (base do Edifício Copan)',
      neighborhood: 'República',
      lat: -23.5465557, lon: -46.6448479,
      days: ['d3'],
      fit: {
        d3: 'Dentro do Copan, na escala 1 do dia — combina arquitetura e comida paulistana sem deslocamento.'
      },
      desc: 'Bar-restaurante icônico na base do Copan, com pratos brasileiros clássicos (virado, panelinha) e arquitetura de época.',
      website: null,
      hours: 'Fechado às segundas historicamente? Confirmar para 28/12 — se fechado, as alternativas do centro cobrem o almoço.',
      note: 'Verificar: alguns registros indicam fechamento às segundas.'
    },
    'rest-ponto-chic': {
      name: 'Ponto Chic (Paissandu)',
      cuisine: 'Lanchonete tradicional (Bauru)',
      price: '$', priceRange: 'R$ 30–70 por pessoa (estimativa, 2025)',
      address: 'Largo do Paissandu, 27, República',
      neighborhood: 'República',
      lat: -23.5428879, lon: -46.6388002,
      days: ['d3'],
      fit: {
        d3: 'A casa do sanduíche Bauru original, a 10 min da Galeria do Rock — lanche histórico e econômico.'
      },
      desc: 'Tradição desde 1922: foi aqui que nasceu o sanduíche Bauru (rosbife fatiado na hora em pão francês).',
      website: 'https://www.pontochic.com.br/',
      hours: 'Segunda a sábado, 12h às 20h (site oficial). Abre na segunda 28/12.',
      photo: null, ph: 'ph-sand'
    },
    'rest-casa-godinho': {
      name: 'Casa Godinho',
      cuisine: 'Deli portuguesa (empadas, bacalhau)',
      price: '$$', priceRange: '≈ R$ 40–90 por pessoa (estimativa, 2024)',
      address: 'Rua XV de Novembro, 155, Sé',
      neighborhood: 'Centro Histórico',
      lat: -23.5457, lon: -46.6306,
      days: ['d3'],
      fit: {
        d3: 'Casa centenária no coração do centro histórico — empadas e petiscos portugueses para um lanche leve entre a Sé e o Mercadão.'
      },
      desc: 'Mercearia de 1888 transformada em deli: empadas, bacalhau, doces e um balcão cheio de história.',
      website: 'https://www.merceariagodinho.com.br/',
      hours: 'Horário de segunda 28/12 não confirmado — verificar.',
      photo: null, ph: 'ph-sea'
    },
    'rest-porque-sim': {
      name: 'Porque Sim',
      cuisine: 'Japonesa caseira casual',
      price: '$$', priceRange: '≈ R$ 50–90 por pessoa (estimativa, 2025)',
      address: 'Rua Thomaz Gonzaga, 75, Liberdade',
      neighborhood: 'Liberdade',
      lat: -23.5571, lon: -46.6352,
      days: ['d3'],
      fit: {
        d3: 'Na coxia da Liberdade — comida japonesa caseira (teishoku, curry, ramen) num clima simpático e sem cerimônia.'
      },
      desc: 'Pequeno restaurante japonês muito querido na Liberdade, especializado em pratos quentes caseiros.',
      website: null,
      hours: 'Confirmar abertura na segunda 28/12 (o bairro fica mais calmo às segundas).',
      photo: null, ph: 'ph-sea'
    },
    'rest-kazu': {
      name: 'Espaço Kazu',
      cuisine: 'Japonesa e confeitaria',
      price: '$$', priceRange: '≈ R$ 60–110 por pessoa (estimativa, 2024)',
      address: 'Rua Thomaz Gonzaga, 84/90, Liberdade',
      neighborhood: 'Liberdade',
      lat: -23.5578539, lon: -46.6355684,
      days: ['d3'],
      fit: {
        d3: 'Salgados e doces japoneses na rua da Liberdade — bom para sobremesa ou lanche da tarde.'
      },
      desc: 'Casa conhecida pelos salgados japoneses e pelo choux cream — confeitaria e restaurante no coração da Liberdade.',
      website: 'https://espacokazu.com.br/',
      hours: 'ATENÇÃO: historicamente fecha às SEGUNDAS-feiras — e o dia 28 é segunda. Confirmar; se fechado, Porque Sim e Tanka são as alternativas.'
    },
    'rest-tanka': {
      name: 'Tanka',
      cuisine: 'Buffet livre asiático',
      price: '$$', priceRange: '≈ R$ 120–165 por pessoa, buffet livre (valores de 2023 — atualizar)',
      address: 'Praça da Liberdade, 149 (dentro do Kyoto Hotel), Liberdade',
      neighborhood: 'Liberdade',
      lat: -23.5552580, lon: -46.6351745,
      days: ['d3'],
      fit: {
        d3: 'Buffet com mais de 100 variedades (japonesa, chinesa, coreana, tailandesa) — resolve bem um grupo com gostos diferentes.'
      },
      desc: 'Buffet livre asiático em frente à estação de metrô Liberdade, com chá e café cortesia.',
      website: 'https://tankarestaurante.com.br/',
      hours: 'Horários divulgados cobrem terça a domingo; CONFIRMAR abertura na segunda 28/12.',
      photo: null, ph: 'ph-sea'
    },
    'rest-vista-cafe': {
      name: 'Vista Café Ibirapuera',
      cuisine: 'Cafeteria e lanches leves',
      price: '$$', priceRange: '≈ R$ 30–70 por pessoa (estimativa, 2025)',
      address: 'MAC USP — mezanino, Av. Pedro Álvares Cabral, 1301',
      neighborhood: 'Parque Ibirapuera',
      lat: -23.5864, lon: -46.6592,
      days: ['d4'],
      option: 'a',
      fit: {
        d4: 'Dentro do próprio MAC USP, no mezanino — café e lanches com vista para o parque se escolherem a Opção A.'
      },
      desc: 'Cafeteria dentro do museu MAC USP, com mezanino de frente para o lago do Ibirapuera. O mesmo prédio abriga o Vista Restaurante na cobertura.',
      website: 'https://vistacafe.vistasaopaulo.com.br/',
      hours: 'Terça a quinta, 10h–19h (Instagram oficial, 2025) — aberto na terça 29/12, mas confirme.',
      photo: null, ph: 'ph-sea'
    },
    'rest-bromelia': {
      name: 'Bromélia Gastronomia',
      cuisine: 'Brasileira casual (dentro do Jardim Botânico)',
      price: '$$', priceRange: 'Pratos ≈ R$ 40–70 (menu divulgado, 2024)',
      address: 'Av. Miguel Estéfano, 3031 (dentro do Jardim Botânico)',
      neighborhood: 'Água Funda',
      lat: -23.6386, lon: -46.6231,
      days: ['d4'],
      option: 'b',
      fit: {
        d4: 'Verificado: existe um restaurante DENTRO do Jardim Botânico, na passarela principal — resolve o almoço sem sair do parque.'
      },
      desc: 'Restaurante na área interna do Jardim Botânico, com pratos brasileiros e vista para a vegetação.',
      website: null,
      hours: 'Confirmar horário de 29/12 com o Jardim Botânico.',
      photo: null, ph: 'ph-green'
    },
    'rest-nico-pasta': {
      name: 'Nico Pasta & Basta',
      cuisine: 'Italiana',
      price: '$$$', priceRange: '≈ R$ 100–180 por pessoa (estimativa, 2025)',
      address: 'Rua Costa Aguiar, 1586, Ipiranga',
      neighborhood: 'Ipiranga (≈ 1 km do museu)',
      lat: null, lon: null, unmapped: true,
      days: ['d4'],
      option: 'c',
      fit: {
        d4: 'A opção mais estruturada perto do Museu do Ipiranga, na própria Rua Costa Aguiar. Endereço verificado; posição no mapa a confirmar no GPS.'
      },
      desc: 'Cantina italiana do Grupo Sala Vip com massas frescas e ambiente amplo — boa para um almoço do dia 29.',
      website: 'https://nicopastabasta.com.br/',
      hours: 'Confirmar horário de 29/12 (terça).',
      photo: null, ph: 'ph-terra'
    },
    'rest-seu-quintal': {
      name: 'Seu Quintal Comedoria',
      cuisine: 'Brasileira caseira',
      price: '$$', priceRange: '≈ R$ 50–90 por pessoa (estimativa, 2025)',
      address: 'Rua Costa Aguiar, 1261, Ipiranga',
      neighborhood: 'Ipiranga (≈ 900 m do museu)',
      lat: null, lon: null, unmapped: true,
      days: ['d4'],
      option: 'c',
      fit: {
        d4: 'Comida brasileira com clima de quintal na Rua Costa Aguiar, no caminho entre o museu e o bairro. Endereço verificado; posição no mapa a confirmar no GPS.'
      },
      desc: 'Comedoria com comida caseira brasileira em ambiente arborizado, recomendada por moradores do Ipiranga.',
      website: null,
      hours: 'Confirmar horário de 29/12 (terça).',
      photo: null, ph: 'ph-green'
    },
    'rest-curry-natural': {
      name: 'Curry Natural',
      cuisine: 'Indiana e vegana',
      price: '$$', priceRange: '≈ R$ 50–90 por pessoa (estimativa, 2025)',
      address: 'Rua Dom Lucas Obes, 242, Ipiranga',
      neighborhood: 'Ipiranga',
      lat: -23.5896, lon: -46.6051,
      days: ['d4'],
      option: 'c',
      fit: {
        d4: 'Opção diferente e acolhedora no Ipiranga, a poucos minutos do museu — curry, dhal e pratos veganos.'
      },
      desc: 'Restaurante indiano/vegano bem avaliado no Ipiranga, para variar do tradicional no dia do museu.',
      website: null,
      hours: 'Confirmar horário de 29/12 (terça).',
      photo: null, ph: 'ph-green'
    }
  };

  // DIAS ----------------------------------------------------------
  const DAYS = [
    {
      id: 'd1', dow: 'Sábado', dateLabel: '26 de dezembro de 2026',
      title: 'Chegada e primeiros passeios',
      intro: 'Dia de chegada: como vocês chegam às 10h30, hoje começamos mais tarde (nos outros dias o encontro seria as 10h00). Almoço com meu pai perto do hotel, contato com o bairro e um fim de tarde leve entre o Museu do Futebol e o Pátio Higienópolis — com flexibilidade para encurtar se o cansaço da viagem bater.',
      schedule: [
        { time: '10h30', label: 'Chegada em São Paulo ✈️', kind: 'confirmed' },
        { time: '11h00', label: 'Transfer para o hotel (Rua Martinho Prado, 173) e check-in', kind: 'main' },
        { time: '12h30', label: 'Almoço com meu pai perto do hotel — Restaurante o Gato que ri 🍽️', kind: 'main' },
        { time: '14h30', label: 'Praça Roosevelt + Parque Augusta, a pé', kind: 'main' },
        { time: '16h30', label: 'Museu do Futebol (Pacaembu)', kind: 'main' },
        { time: '18h00', label: 'Shopping Pátio Higienópolis — passeio e compras', kind: 'main' },
        { time: '19h30', label: 'Jantar: no Pátio Higienópolis ou perto do hotel', kind: 'food' }
      ],
      logistics: [
        'chegam a São Paulo às 10h30.',
        'Transfer para o hotel na Rua Martinho Prado, 173, Consolação.',
        'Almoço com meu pai perto do hotel!'
      ],
      sequence: ['att-hotel', 'att-praca-roosevelt', 'att-parque-augusta', 'att-museu-futebol', 'att-patio-higienopolis'],
      attractions: ['att-praca-roosevelt', 'att-parque-augusta', 'att-museu-futebol', 'att-patio-higienopolis'],
      alternatives: [],
      restaurants: ['rest-gato-que-ri', 'rest-forno', 'rest-estadao', 'rest-sukiya', 'rest-jardim-napoli', 'rest-esther-rooftop'],
      extraRestaurants: [
        'No Pátio Higienópolis há várias cafeterias e restaurantes em um só lugar — contamos com eles para o jantar do dia 26 se a tarde terminar lá. (Estabelecimentos específicos a confirmar na hora.)'
      ],
      notice: {
        type: 'terra',
        icon: '🧳',
        html: '<strong>Dia de chegada:</strong> a ordem acima é o plano, mas tudo depois do almoço é flexível — se a gente preferir descansar no hotel e jantar perto, perfeito. <strong>Almoço com o pai: O Gato Que Ri (Largo do Arouche), 12h30.</strong>'
      }
    },
    {
      id: 'd2', dow: 'Domingo', dateLabel: '27 de dezembro de 2026',
      title: 'Avenida Paulista: arte, cultura e sabores',
      intro: 'Encontro às 9h30. Domingo na Paulista é um espetáculo à parte: a avenida fecha para carros e vira um calçadão de gente, música e comida de rua. Museus e centros culturais são opcionais — cada um escolhe o que quer ver. À noite, pizza em casa com a família.',
      schedule: [
        { time: '9h30', label: 'Encontro no hotel e saída a pé para a Paulista', kind: 'confirmed' },
        { time: '10h00', label: 'Parque Trianon', kind: 'main' },
        { time: '10h45', label: 'MASP', kind: 'main' },
        { time: '12h30', label: 'Lanche da tarde no Domingo Aberto: milho, pastel, esfiha, shawarma + cafés da Paulista 🍽️', kind: 'food' },
        { time: '14h00', label: 'Cidade Matarazzo', kind: 'main' },
        { time: '15h30', label: 'Casa das Rosas', kind: 'main' },
        { time: '16h30', label: 'Sesc Avenida Paulista, Itaú Cultural ou Japan House — a depender da vontade', kind: 'optional' },
        { time: '18h30', label: 'Volta ao hotel para descansar', kind: 'main' },
        { time: '19h30', label: 'Jantar na minha casa, com a minha família!', kind: 'family' }
      ],
      logistics: [
        'Noite: jantar na minha casa, com a minha família.'
      ],
      sequence: ['att-trianon', 'att-masp', 'att-cidade-matarazzo', 'att-casa-das-rosas', 'att-japan-house', 'att-itau-cultural', 'att-sesc-paulista', 'att-street-food-paulista'],
      attractions: ['att-trianon', 'att-masp', 'att-cidade-matarazzo', 'att-casa-das-rosas', 'att-japan-house', 'att-itau-cultural', 'att-sesc-paulista', 'att-street-food-paulista'],
      alternatives: [],
      restaurants: ['rest-piolin', 'rest-aizome', 'rest-riviera', 'rest-bella-paulista', 'rest-baianeira'],
      extraRestaurants: [
        'Comida de rua e cafés ao longo da própria avenida: pastel, milho, esfiha, shawarma e café — a escolha exata depende do que estiver funcionando no domingo.'
      ],
      notice: {
        type: 'green',
        icon: '🚶',
        html: '<strong>Domingo na Paulista:</strong> a avenida é fechada para carros aos domingos (programação de veículos, feiras e atividades) e os museus funcionam em horários próprios. <strong>Confirme a programação e os horários de 27/12</strong> nos sites oficiais — o período entre Natal e Ano Novo pode ter exceções.'
      }
    },
    {
      id: 'd3', dow: 'Segunda', dateLabel: '28 de dezembro de 2026',
      title: 'Centro histórico, arquitetura e Liberdade',
      intro: 'Encontro às 9h30. O dia mais "paulistano" do roteiro: o centro velho a pé, na sequência geográfica, terminando na Liberdade para o jantar. Não é preciso comer em todos os lugares da lista — escolher entre almoço completo, lanches rápidos ou várias paradas pequenas.',
      schedule: [
        { time: '9h30', label: 'Encontro no hotel; deslocamento até o centro (metrô ou táxi)', kind: 'confirmed' },
        { time: '10h00', label: 'Edifício Copan', kind: 'main' },
        { time: '10h45', label: 'Galeria do Rock', kind: 'main' },
        { time: '11h15', label: 'Passar pelo Farol Santander — só o exterior (fechado às segundas)', kind: 'optional' },
        { time: '11h45', label: 'Mosteiro de São Bento', kind: 'main' },
        { time: '12h30', label: 'Almoço no Mercado Municipal 🍽️', kind: 'food' },
        { time: '14h30', label: 'Catedral da Sé', kind: 'main' },
        { time: '16h00', label: 'Liberdade: passeio, lanches e compras', kind: 'main' },
        { time: '19h00', label: 'Jantar na Liberdade (Porque Sim, Tanka ou afins)', kind: 'food' }
      ],
      logistics: [],
      sequence: ['att-copan', 'att-galeria-rock', 'att-farol-santander', 'att-mercado-municipal', 'att-mosteiro-sao-bento', 'att-catedral-se', 'att-liberdade'],
      attractions: ['att-copan', 'att-galeria-rock', 'att-farol-santander', 'att-mercado-municipal', 'att-mosteiro-sao-bento', 'att-catedral-se', 'att-liberdade'],
      alternatives: [],
      restaurants: ['rest-estadao', 'rest-mancini', 'rest-dona-onca', 'rest-ponto-chic', 'rest-casa-godinho', 'rest-porque-sim', 'rest-kazu', 'rest-tanka'],
      extraRestaurants: [
        'O próprio Mercado Municipal é um destino de almoço: sanduíche de mortadela no balcão do Hocca ou pastel de bacalhau contam como refeição completa.'
      ]
    },
    {
      id: 'd4', dow: 'Terça', dateLabel: '29 de dezembro de 2026',
      title: 'Um respiro verde em São Paulo',
      intro: 'Encontro às 9h30. Três saídas bem diferentes — o grupo escolhe UMA como plano principal do dia (ou divide em duplas/trios e se encontra depois). Todas exigem deslocamento; nenhuma precisa virar maratona.',
      schedule: [
        { time: '9h30', label: 'Encontro no hotel e saída para o passeio escolhido', kind: 'confirmed' },
        { time: '10h30', label: 'Chegada ao parque e início da visita', kind: 'main' },
        { time: '12h30', label: 'Almoço dentro ou perto do parque 🍽️', kind: 'food' },
        { time: '15h30', label: 'Volta para a região do hotel — fim de tarde livre', kind: 'main' }
      ],
      logistics: [],
      isOutingChoice: true,
      outings: ['out-ibirapuera', 'out-jardim-botanico', 'out-ipiranga'],
      sequence: [],
      attractions: ['att-ibirapuera', 'att-mac-usp', 'att-jardim-botanico', 'att-zoo-sp', 'att-museu-ipiranga'],
      alternatives: [],
      restaurants: ['rest-vista-cafe', 'rest-bromelia', 'rest-nico-pasta', 'rest-seu-quintal', 'rest-curry-natural'],
      extraRestaurants: [
        'No dia do Jardim Botânico, o Zoológico de São Paulo fica ao lado (Av. Miguel Estéfano, 4241) — uma opção "ao redor" para esticar o dia, com ingresso à parte.'
      ],
      outingsDetail: [
        {
          id: 'out-ibirapuera', label: 'A', name: 'Parque Ibirapuera + MAC USP',
          desc: 'Caminhada pelo parque (lagos, jardins e arquitetura de Niemeyer) e visita ao MAC USP se as exposições estiverem boas. ATENÇÃO sobre a Bienal: a 36ª edição termina em 11/01/2026 — em dezembro de 2026 NÃO deve haver Bienal no pavilhão (a próxima, a 37ª, é só em 2027). Verificar a programação de exposições do pavilhão antes de contar com ela.',
          transport: '≈ 20–30 min de carro/táxi do hotel ou metrô até o portão.'
        },
        {
          id: 'out-jardim-botanico', label: 'B', name: 'Jardim Botânico (+ arredores)',
          desc: 'Jardins, lagos e mata preservada — a saída mais tranquila e contemplativa. Ao redor: o Zoológico de São Paulo fica ao lado (ingresso à parte) e o Parque do Estado fica na mesma avenida, podemos visitar se quiserem.',
          transport: 'Zona sul: ≈ 40–50 min de carro/táxi do hotel. Ingresso necessário (abre seg–sex das 9h às 17h).'
        },
        {
          id: 'out-ipiranga', label: 'C', name: 'Museu do Ipiranga + Parque da Independência',
          desc: 'A opção de história e arquitetura: a grande exposição do museu reaberto e a caminhada pelos jardins do Parque da Independência, tudo no mesmo lugar.',
          transport: '≈ 25–35 min de carro/táxi do hotel; metrô até Alto do Ipiranga + caminhada.'
        }
      ],
      notice: {
        type: 'green',
        icon: '🌳',
        html: '<strong>Como funciona o dia 29:</strong> são três planos <em>mutuamente exclusivos</em>. Vote no que preferem e o resumo coletivo mostra o favorito — mas a decisão final é do grupo, no dia. <strong>A ideia da Serra da Cantareira (Pedra Grande) ficou de fora:</strong> o núcleo abre de quarta a domingo e o dia 29/12 é terça — além da trilha ser longa, o parque não abre.' 
      }
    },
    {
      id: 'd5', dow: 'Quarta', dateLabel: '30 de dezembro de 2026',
      title: 'Últimos momentos em São Paulo',
      intro: 'Encontro às 9h30. Manhã leve: café da manhã sem pressa, uma última caminhada pela Consolação e pela Rua Augusta. Sem excursões longas.',
      schedule: [
        { time: '9h30', label: 'Encontro; café da manhã tranquilo (Bella Paulista ou padaria por perto) ☕', kind: 'confirmed' },
        { time: '10h30', label: 'Caminhada pela Consolação e Rua Augusta ', kind: 'main' },
        { time: '11h45', label: 'Volta ao hotel: malas e check-out', kind: 'main' },
        { time: '12h30', label: 'Saída para o aeroporto 🚗', kind: 'confirmed' },
        { time: '15h50', label: 'Voo de volta para Vitória ✈️', kind: 'confirmed' }
      ],
      logistics: [
        'Voo de volta para Vitória às 15h50 (aeroporto a confirmar).',
        'Sair do hotel por volta das 12h30–13h00, dependendo do aeroporto e do trânsito.'
      ],
      sequence: ['att-passeio-consolacao'],
      attractions: ['att-passeio-consolacao'],
      alternatives: [],
      restaurants: ['rest-bella-paulista', 'rest-sukiya', 'rest-forno'],
      extraRestaurants: [
        'Também há cafeterias e padarias na Rua Augusta e no Pátio Higienópolis, a poucos minutos do hotel — para o café da manhã, vale simplesmente escolher a porta mais convidativa.'
      ],
      notice: {
        type: 'terra',
        icon: '✈️',
        html: '<strong>Nada muito longe hoje:</strong> a prioridade é chegar ao aeroporto com folga para o voo das 15h50. Mantemos tudo num raio caminhável do hotel.'
      }
    }
  ];

  // Marcadores no mapa por dia (em ordem de sequência sugerida)
  function dayMarkers(dayId) {
    const day = DAYS.find(d => d.id === dayId);
    const out = [];
    const seen = new Set();
    (day.sequence.length ? day.sequence : day.attractions).forEach((id, i) => {
      const a = ATTRACTIONS[id];
      if (!a || a.lat == null || seen.has(id)) return;
      seen.add(id);
      out.push({ id, kind: 'attraction', seq: a.noSeq ? null : (day.sequence.length ? i : null), lat: a.lat, lon: a.lon });
    });
    (day.alternatives || []).forEach(id => {
      const a = ATTRACTIONS[id];
      if (!a || a.lat == null || seen.has(id)) return;
      seen.add(id);
      out.push({ id, kind: 'alternative', seq: null, lat: a.lat, lon: a.lon });
    });
    RESTAURANT_LIST.filter(r => r.days.includes(dayId) && !r.unmapped && r.lat != null).forEach(r => {
      out.push({ id: r.id, kind: 'restaurant', option: r.option, seq: null, lat: r.lat, lon: r.lon });
    });
    return out;
  }

  const RESTAURANT_LIST = Object.keys(RESTAURANTS).map(id => Object.assign({ id }, RESTAURANTS[id]));
  const ATTRACTION_LIST = Object.keys(ATTRACTIONS).map(id => Object.assign({ id }, ATTRACTIONS[id]));

  // Caixa que envolve todos os pontos mapeados (com folga) — usada para
  // limitar a navegação do mapa à área coberta pelos tiles locais (tiles/).
  const MAP_BOUNDS = (() => {
    let s = 90, n = -90, w = 180, e = -180;
    DAYS.forEach(d => dayMarkers(d.id).forEach(m => {
      s = Math.min(s, m.lat); n = Math.max(n, m.lat);
      w = Math.min(w, m.lon); e = Math.max(e, m.lon);
    }));
    const pad = 0.015;
    return { south: s - pad, west: w - pad, north: n + pad, east: e + pad };
  })();

  window.SPData = {
    trip: {
      title: 'São Paulo, em família',
      subtitle: 'Uma viagem para explorar, comer bem e descobrir a cidade juntos.',
      dates: '26–30 de dezembro de 2026',
      arrival: { when: '26 de dezembro de 2026, às 10h30', what: 'Chegada de Bia em São Paulo' },
      departure: { when: '30 de dezembro de 2026, às 15h50', what: 'Voo de volta para Vitória (aeroporto a confirmar)' },
      accommodation: { name: 'Rua Martinho Prado, 173', area: 'Consolação, São Paulo, Brasil', note: 'Perto da Rua Augusta e da Avenida Paulista' },
      heroImage: IMG.hero,
      people: 'Bia, os pais dela, a irmã e o organizador'
    },
    days: DAYS,
    attractions: ATTRACTIONS,
    attractionsList: ATTRACTION_LIST,
    restaurants: RESTAURANTS,
    restaurantsList: RESTAURANT_LIST,
    dayMarkers: dayMarkers,
    mapBounds: MAP_BOUNDS,

    /** Nome amigável de qualquer item (para exportação e resumos) */
    itemName(id) {
      if (ATTRACTIONS[id]) return ATTRACTIONS[id].name;
      if (RESTAURANTS[id]) return RESTAURANTS[id].name;
      if (id.startsWith('out-')) {
        const d4 = DAYS[3];
        const o = (d4.outingsDetail || []).find(x => x.id === id);
        return o ? o.name : id;
      }
      return id;
    },

    /** Dia a que um item pertence (para resumo por dia) */
    itemDay(id) {
      if (ATTRACTIONS[id]) {
        const d = DAYS.find(dd => dd.attractions.includes(id) || dd.alternatives.includes(id));
        return d ? d.id : null;
      }
      if (RESTAURANTS[id]) {
        const d = DAYS.find(dd => dd.restaurants.includes(id));
        return d ? d.id : null;
      }
      return null;
    }
  };
})();
