import { AnimatePresence, motion } from "framer-motion";
import { X } from "lucide-react";

export type AppModalType = "android" | "ios" | null;

interface Props {
  appModal: AppModalType;
  onClose: () => void;
}

export function AppInstallModal({ appModal, onClose }: Props) {
  return (
    <AnimatePresence>
      {appModal && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[100] flex items-end sm:items-center justify-center px-4 pb-6 sm:pb-0"
          onClick={onClose}
        >
          <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" />
          <motion.div
            initial={{ y: 60, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 60, opacity: 0 }}
            transition={{ type: "spring", damping: 28, stiffness: 320 }}
            className="relative bg-white rounded-3xl shadow-2xl w-full max-w-md overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className={`px-6 pt-6 pb-4 ${appModal === "android" ? "bg-[#3DDC84]" : "bg-black"}`}>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  {appModal === "android" ? (
                    <svg viewBox="0 0 24 24" className="w-8 h-8 fill-white" aria-hidden="true"><path d="M17.523 15.3414c-.5511 0-.9993-.4486-.9993-.9997s.4482-.9993.9993-.9993c.5511 0 .9993.4482.9993.9993.0001.5511-.4482.9997-.9993.9997m-11.046 0c-.5511 0-.9993-.4486-.9993-.9997s.4482-.9993.9993-.9993c.5511 0 .9993.4482.9993.9993 0 .5511-.4483.9997-.9993.9997m11.4045-6.02l1.9973-3.4592a.416.416 0 00-.1521-.5676.416.416 0 00-.5676.1521l-2.0223 3.503C15.5902 8.2439 13.8533 7.8508 12 7.8508s-3.5902.3931-5.1367 1.0729L4.841 5.4207a.4161.4161 0 00-.5677-.1521.4157.4157 0 00-.1521.5676l1.9973 3.4592C2.6889 11.1867.3432 14.6589 0 18.761h24c-.3435-4.1021-2.6892-7.5743-6.1185-9.4396"/></svg>
                  ) : (
                    <svg viewBox="0 0 24 24" className="w-8 h-8 fill-white" aria-hidden="true"><path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.8-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M13 3.5c.73-.83 1.94-1.46 2.94-1.5.13 1.17-.34 2.35-1.04 3.19-.69.85-1.83 1.51-2.95 1.42-.15-1.15.41-2.35 1.05-3.11z"/></svg>
                  )}
                  <div>
                    <p className="text-white font-bold text-lg leading-tight">
                      {appModal === "android" ? "Android telepítés" : "iPhone / iPad telepítés"}
                    </p>
                    <p className="text-white/80 text-xs">fagyi.com – ingyenes app</p>
                  </div>
                </div>
                <button onClick={onClose} className="text-white/80 hover:text-white p-1">
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            <div className="p-6 space-y-4">
              <p className="text-sm text-muted-foreground font-medium">
                {appModal === "android"
                  ? "A fagyi.com app ingyenesen telepíthető Android telefonra Chrome böngészőből:"
                  : "A fagyi.com app ingyenesen telepíthető iPhone-ra és iPadre Safari böngészőből:"}
              </p>

              {appModal === "android" ? (
                <ol className="space-y-3">
                  {[
                    { step: "1", icon: "🌐", text: "Nyisd meg a fagyi.com oldalt Chrome böngészőben" },
                    { step: "2", icon: "⋮", text: "Koppints a jobb felső sarokban lévő hárompontos menüre (⋮)" },
                    { step: "3", icon: "📲", text: 'Válaszd az „Alkalmazás telepítése" vagy „Hozzáadás a kezdőképernyőhöz" lehetőséget' },
                    { step: "4", icon: "✅", text: "Koppints a Telepítés gombra — kész! Az ikon megjelenik a kezdőképernyőn." },
                  ].map(({ step, icon, text }) => (
                    <li key={step} className="flex items-start gap-3">
                      <span className="flex-shrink-0 w-7 h-7 rounded-full bg-[#3DDC84]/20 text-[#2a9e5c] flex items-center justify-center text-xs font-bold">{step}</span>
                      <span className="text-sm text-foreground leading-relaxed"><span className="mr-1">{icon}</span>{text}</span>
                    </li>
                  ))}
                </ol>
              ) : (
                <ol className="space-y-3">
                  {[
                    { step: "1", icon: "🌐", text: "Nyisd meg a fagyi.com oldalt Safari böngészőben (iPhone-on)" },
                    { step: "2", icon: "📤", text: "Koppints az alsó eszköztáron lévő megosztás ikonra (□ nyíllal)" },
                    { step: "3", icon: "➕", text: `Görgess le és válaszd a "Hozzáadás a kezdőképernyőhöz" lehetőséget` },
                    { step: "4", icon: "✅", text: `Koppints a "Hozzáadás" gombra — kész! Az ikon megjelenik a kezdőképernyőn.` },
                  ].map(({ step, icon, text }) => (
                    <li key={step} className="flex items-start gap-3">
                      <span className="flex-shrink-0 w-7 h-7 rounded-full bg-gray-100 text-gray-600 flex items-center justify-center text-xs font-bold">{step}</span>
                      <span className="text-sm text-foreground leading-relaxed"><span className="mr-1">{icon}</span>{text}</span>
                    </li>
                  ))}
                </ol>
              )}

              <div className="pt-2 border-t border-border">
                <p className="text-xs text-muted-foreground text-center">
                  🍦 Az app offline is megnyílik · Ingyenes · Nincs app store szükséges
                </p>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
