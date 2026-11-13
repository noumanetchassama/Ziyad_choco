import { MessageCircle } from 'lucide-react'
import { useSettings } from '../../context/SettingsContext'
import { whatsappLink } from '../../utils/format'

/** Bouton WhatsApp flottant affiché sur tout le site public. */
export default function WhatsAppFloat() {
  const { get } = useSettings()
  const whatsapp = get('whatsapp_number')
  if (!whatsapp) return null

  return (
    <a
      href={whatsappLink(whatsapp, 'Bonjour Ziyad_Choco Shop !')}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Nous contacter sur WhatsApp"
      className="fixed bottom-5 right-5 z-40 flex h-14 w-14 items-center justify-center rounded-full bg-[#25D366] text-white shadow-lg transition-transform hover:scale-110"
    >
      <MessageCircle size={26} />
    </a>
  )
}
