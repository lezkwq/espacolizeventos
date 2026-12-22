export const venue = {
  name: 'Espaço Liz Eventos',
  city: 'Redenção',
  state: 'PA',
  street: 'Rua Onze, Santos Dumont',
  postalCode: '68551-130',
  phone: '(94) 99186-3510',
  international: '5594991863510',
  instagram: 'https://www.instagram.com/espacolizeventos/',
  handle: '@espacolizeventos',
  linktree: 'https://linktr.ee/Espacolizeventos',
  map: 'https://www.google.com/maps/place/Espa%C3%A7o+Liz/@-8.0450716,-50.0320819,15z/data=!4m10!1m2!2m1!1zRXNwYcOnbyBMaXogUmVkZW7Dp8OjbyBQQQ!3m6!1s0x92dffd99bb6cacdf:0xe9d866190c901520!8m2!3d-8.0582115!4d-50.0139974!15sChlFc3Bhw6dvIExpeiBSZWRlbsOnw6NvIFBBWhsiGWVzcGHDp28gbGl6IHJlZGVuw6fDo28gcGGSAQtldmVudF92ZW51ZZoBRENpOURRVWxSUVVOdlpFTm9kSGxqUmpsdlQycHNUazR4UmtsTlZuQjRWMVpLU0ZaWVFrTmhNbmN5WWtWa01GRXhSUkFC4AEA-gEECAAQOQ!16s%2Fg%2F11zh3y01fm?entry=ttu&g_ep=EgoyMDI2MTIxNi4wIKXMDSoASAFQAw%3D%3D',
  mapEmbed: 'https://www.google.com/maps/embed?pb=!1m14!1m8!1m3!1d15802.206616490837!2d-50.0320819!3d-8.0450716!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x92dffd99bb6cacdf%3A0xe9d866190c901520!2sEspa%C3%A7o%20Liz!5e0!3m2!1spt-BR!2sbr!4v1797964645860!5m2!1spt-BR!2sbr',
  latitude: -8.0582115,
  longitude: -50.0139974,
  capacity: 200,
  tables: 15,
  chairs: 36,
  rating: '5,0',
  reviewsCount: 16,
};

export const cityLine = `${venue.city}, ${venue.state}, CEP ${venue.postalCode}`;
export const address = `${venue.street}, ${cityLine}`;
export const logo = '/images/identidade/logo-espaco-liz.png';
export const privacyPath = '/politica-de-privacidade';
export const heroDesktop = '/images/hero/piscina-desktop.jpg';
export const heroMobile = '/images/hero/piscina-mobile.jpg';
export const wideHero = '(min-width: 700px) and (min-aspect-ratio: 1/1)';
export const title = `${venue.name} | Espaço para eventos em ${venue.city}, ${venue.state}`;
export const description = `Conheça o ${venue.name} em ${venue.city}, no Pará. Veja a piscina, a área coberta, a estrutura para até ${venue.capacity} convidados e consulte uma data pelo WhatsApp.`;
export const infrastructure = 'Piscina iluminada com cascata, churrasqueira e cozinha, área coberta, quarto climatizado com cama de casal e berço, banheiros e pula-pula.';
export const navigation = [
  ['o-espaco', 'O espaço'], ['estrutura', 'Estrutura'], ['eventos', 'Eventos'],
  ['avaliacoes', 'Avaliações'], ['localizacao', 'Localização'], ['duvidas', 'Dúvidas'],
];

export const gallery = [
  ['varanda-mesas', 'Área coberta', 'Mesas com toalhas xadrez e cadeiras na varanda coberta', '50% 57%'],
  ['cozinha-gourmet', 'Cozinha e churrasqueira', 'Bancada em L e churrasqueira junto à parede de tijolos', '50% 58%'],
  ['salao-mesa-rede', 'Salão', 'Mesa comprida de madeira e rede no salão', '50% 67%'],
  ['redario', 'Redário', 'Rede suspensa junto à abertura da área coberta', '56% 59%'],
  ['quarto', 'Quarto climatizado', 'Quarto com cama de casal, berço e ar-condicionado', '50% 63%'],
  ['pula-pula', 'Pula-pula', 'Pula-pula com rede colorida e cadeiras sobre o gramado', '50% 55%'],
  ['banheiro', 'Banheiro', 'Banheiro com lavatório, espelho e vaso sanitário', '50% 54%'],
  ['vista-geral', 'Vista geral', 'Vista elevada da piscina, do gramado e da cobertura', '50% 52%'],
];

export const types = [
  'Aniversário', 'Festa infantil', 'Casamento', 'Chá de bebê', 'Chá revelação',
  'Chá de bebê/revelação ou festa infantil', 'Confraternização', 'Palestra',
  'Confraternização ou palestra', 'Outro',
];

export const categories = [
  ['Aniversários', 'aniversario', types[0], '45% 57%'],
  ['Casamentos', 'casamento', types[2], '50% 40%'],
  ['Chás e festas infantis', 'cha-bebe', types[5], '50% 54%'],
  ['Confraternizações e palestras', 'encontros-palestras', types[8], '50% 49%'],
];

export const reviews = [
  ['Criscila Dayanne', 'Espaço maravilhoso, aconchegante, muito organizado e limpo, tem bastante espaço.'],
  ['João Campos', 'Ótimo lugar, muito espaçoso, tudo bem organizado e limpo.'],
  ['Rafael Paula Mourao', 'Super indico Espaço liz em redenção, lugar ideal para festas e eventos, ambiente familiar e seguro.'],
  ['Deijair Fernandes Silva', 'Espaço maravilhoso o melhor que já vi em Redenção grande limpo e muito confortável'],
];

export const questions = [
  ['Quantas pessoas o espaço comporta?', `O Espaço Liz recebe eventos de até ${venue.capacity} convidados. Temos ${venue.tables} mesas e ${venue.chairs} cadeiras. Se precisar de mobiliário adicional, consulte a equipe para organizar os detalhes do seu evento.`],
  ['O que o espaço tem?', 'Temos área coberta, piscina iluminada com cascata, churrasqueira, cozinha, quarto climatizado com cama de casal e berço, banheiros e pula-pula. Na hora de solicitar o orçamento, confirme as condições de uso com a equipe.'],
  ['Qual é o valor da locação?', 'Consulte a equipe pelo WhatsApp. Informe a data e quantas pessoas pretende convidar para receber as informações de orçamento.'],
  ['Posso levar minha própria decoração ou buffet?', 'Se você já tem decoração ou buffet em mente, converse com a nossa equipe antes de contratar para confirmar as condições da locação.'],
  ['Como faço para reservar uma data?', 'Clique em Consultar uma data, informe os dados do evento e envie a solicitação pelo WhatsApp. A equipe vai confirmar a disponibilidade e orientar você sobre a reserva.'],
  ['Posso visitar o espaço antes de reservar?', 'Fale com a equipe pelo WhatsApp para combinar uma visita e conhecer a estrutura de perto.'],
];
