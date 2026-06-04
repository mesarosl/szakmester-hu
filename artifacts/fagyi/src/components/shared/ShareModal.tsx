import { useState } from "react";
import { Share2, Copy, Check, X, MessageCircle, Mail, MessageSquare, Phone } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";

interface ShareModalProps {
  title: string;
  url?: string;
  description?: string;
}

export function ShareModal({ title, url, description }: ShareModalProps) {
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const { toast } = useToast();

  const shareUrl = url || (typeof window !== "undefined" ? window.location.href : "");
  const shareText = `${title} – fagyi.com`;
  const encodedUrl = encodeURIComponent(shareUrl);
  const encodedText = encodeURIComponent(shareText);

  const shareOptions = [
    {
      name: "WhatsApp",
      color: "bg-[#25D366] hover:bg-[#1da851] text-white",
      href: `https://wa.me/?text=${encodeURIComponent(shareText + "\n" + shareUrl)}`,
      icon: (
        <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
          <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51a12.8 12.8 0 00-.57-.01c-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
        </svg>
      ),
    },
    {
      name: "Viber",
      color: "bg-[#7360f2] hover:bg-[#5b4bd4] text-white",
      href: `viber://forward?text=${encodeURIComponent(shareText + "\n" + shareUrl)}`,
      icon: (
        <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
          <path d="M11.398.002C9.473.028 5.331.344 3.014 2.467 1.294 4.177.693 6.698.623 9.82c-.07 3.12-.14 8.97 5.5 10.554h.006l-.006 2.418s-.038.972.61 1.17c.779.238 1.232-.492 1.977-1.288l1.346-1.546c3.697.308 6.542-.395 6.863-.497.746-.24 4.968-.775 5.65-6.317.703-5.712-.34-9.319-2.21-10.96l-.003-.003c-.545-.49-2.73-2.073-7.958-2.35zm.182 1.79s4.367-.008 6.972 1.835c1.6 1.332 2.44 4.266 1.855 9.07-.562 4.636-3.958 4.902-4.59 5.103-.267.086-2.76.7-5.908.493 0 0-2.343 2.813-3.074 3.546-.114.115-.246.16-.337.138-.13-.032-.165-.188-.163-.41l.019-3.464c-4.818-1.333-4.534-6.342-4.478-8.98.056-2.638.542-4.73 1.99-6.067 2.001-1.854 5.714-2.264 7.714-2.264zm-.073 3.01c-.225-.003-.43.032-.598.109-.372.173-.604.54-.604.54s-.307.393-.066.786c.57.926.92 1.44 1.574 2.313.343.455 1.255 1.128 1.255 1.128l.47.345s.27.21.416.137c.144-.073.374-.274.374-.274s.244-.196.297-.495c.054-.298-.04-.504-.04-.504s-.268-.37-.494-.547c-.225-.177-.623-.475-.786-.68-.116-.145-.095-.43.054-.608.148-.177 1.214-1.467 1.214-1.467s.222-.315.09-.55c-.132-.236-.46-.268-.46-.268s-.22-.063-.444-.129a1.13 1.13 0 00-.252-.042zm3.327 7.032c-.15.003-.297.05-.422.152-.13.104-.193.236-.183.365.012.207.195.358.395.341.139-.012.264-.094.325-.225.066-.143.038-.315-.068-.434a.393.393 0 00-.047-.199zm-6.32-6.928c-.097.003-.188.016-.275.044-.355.112-.547.437-.468.769.087.369.457.587.815.488.359-.099.56-.476.454-.835-.087-.296-.327-.474-.526-.466zm5.614 2.43c-.252-.005-.51.11-.665.35-.133.205-.14.464-.018.676.148.26.442.396.736.335.293-.06.518-.298.558-.598.024-.178-.026-.357-.143-.492a.714.714 0 00-.468-.271zm-3.013-.46c-.345.001-.643.233-.7.568-.071.407.2.798.607.87.406.071.797-.2.869-.607.071-.407-.2-.798-.607-.87a.876.876 0 00-.169-.961z"/>
        </svg>
      ),
    },
    {
      name: "E-mail",
      color: "bg-[#EA4335] hover:bg-[#c23321] text-white",
      href: `mailto:?subject=${encodedText}&body=${encodeURIComponent((description ? description + "\n\n" : "") + shareUrl)}`,
      icon: <Mail className="w-5 h-5" />,
    },
    {
      name: "SMS",
      color: "bg-[#34C759] hover:bg-[#28a046] text-white",
      href: `sms:?body=${encodeURIComponent(shareText + "\n" + shareUrl)}`,
      icon: <MessageSquare className="w-5 h-5" />,
    },
    {
      name: "Messenger",
      color: "bg-[#0084FF] hover:bg-[#006ed4] text-white",
      href: `https://www.facebook.com/dialog/send?link=${encodedUrl}&app_id=291494419107518&redirect_uri=${encodedUrl}`,
      icon: <MessageCircle className="w-5 h-5" />,
    },
    {
      name: "Instagram",
      color: "bg-gradient-to-br from-[#f9ce34] via-[#ee2a7b] to-[#6228d7] hover:opacity-90 text-white",
      href: "#",
      isInstagram: true,
      icon: (
        <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
          <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"/>
        </svg>
      ),
    },
  ];

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
      toast({ title: "Link másolva!", description: "Illeszd be bárhová.", duration: 2000 });
    } catch {
      toast({ title: "Másolás sikertelen", variant: "destructive", duration: 2000 });
    }
  };

  const handleInstagram = () => {
    handleCopy();
    toast({
      title: "Link másolva!",
      description: "Nyisd meg az Instagramot és illeszd be a sztoridba vagy DM-be.",
      duration: 4000,
    });
  };

  return (
    <>
      <Button
        variant="outline"
        className="rounded-full flex items-center gap-2"
        onClick={() => setOpen(true)}
        data-testid="btn-share-recipe"
      >
        <Share2 className="w-4 h-4" /> Megosztás
      </Button>

      {open && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 backdrop-blur-sm p-4"
          onClick={(e) => e.target === e.currentTarget && setOpen(false)}
        >
          <div className="bg-white rounded-3xl shadow-2xl w-full max-w-sm overflow-hidden">
            <div className="flex items-center justify-between p-6 border-b border-gray-100">
              <div>
                <h3 className="font-serif font-bold text-lg text-gray-900">Megosztás</h3>
                <p className="text-sm text-gray-500 truncate max-w-[220px]">{title}</p>
              </div>
              <button
                onClick={() => setOpen(false)}
                className="w-8 h-8 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6 space-y-3">
              <div className="grid grid-cols-3 gap-3">
                {shareOptions.map((opt) => (
                  opt.isInstagram ? (
                    <button
                      key={opt.name}
                      onClick={handleInstagram}
                      className={`flex flex-col items-center gap-2 p-3 rounded-2xl transition-all ${opt.color}`}
                    >
                      {opt.icon}
                      <span className="text-xs font-semibold">{opt.name}</span>
                    </button>
                  ) : (
                    <a
                      key={opt.name}
                      href={opt.href}
                      target={opt.href.startsWith("http") ? "_blank" : undefined}
                      rel="noopener noreferrer"
                      onClick={() => setOpen(false)}
                      className={`flex flex-col items-center gap-2 p-3 rounded-2xl transition-all ${opt.color}`}
                    >
                      {opt.icon}
                      <span className="text-xs font-semibold">{opt.name}</span>
                    </a>
                  )
                ))}
              </div>

              <div className="flex items-center gap-2 bg-gray-50 rounded-2xl p-3 border border-gray-200">
                <span className="text-xs text-gray-500 flex-1 truncate">{shareUrl}</span>
                <button
                  onClick={handleCopy}
                  className="flex items-center gap-1 text-xs font-semibold text-primary hover:text-primary/80 transition-colors flex-shrink-0"
                >
                  {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                  {copied ? "Másolva!" : "Másolás"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
