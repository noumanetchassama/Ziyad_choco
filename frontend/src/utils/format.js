/** Formate un prix en FCFA : 15000 → "15 000 FCFA" */
export const formatPrice = (price) => {
  if (price === null || price === undefined || price === '') return ''
  return `${Number(price).toLocaleString('fr-FR').replace(/ /g, ' ')} FCFA`
}

/**
 * Construit le lien wa.me avec message prérempli pour un produit.
 * @param {string} phone  Numéro WhatsApp au format international sans "+" (ex: 22890000000)
 * @param {string} productName
 * @param {number} price
 */
export const whatsappProductLink = (phone, productName, price) => {
  const digits = String(phone || '').replace(/\D/g, '')
  const message = `Bonjour Ziyad_Choco shop, je suis intéressé(e) par le produit ${productName} affiché au prix de ${formatPrice(price)}. Est-il disponible ?`
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`
}

/** Lien WhatsApp générique (page contact, footer) */
export const whatsappLink = (phone, text = 'Bonjour Ziyad_Choco Shop !') => {
  const digits = String(phone || '').replace(/\D/g, '')
  return `https://wa.me/${digits}?text=${encodeURIComponent(text)}`
}
