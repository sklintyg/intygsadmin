export const withProtocol = (href) => (/^(https?:\/\/|mailto:)/i.test(href) ? href : 'http://' + href)
