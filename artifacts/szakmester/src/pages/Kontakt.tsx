import { MapPin, Phone, Mail, Clock } from "lucide-react";
import { useSeo } from "@/hooks/useSeo";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import { SiFacebook, SiInstagram, SiYoutube, SiTiktok } from "react-icons/si";
import useEmblaCarousel from "embla-carousel-react";
import { useEffect, useState } from "react";
import { BannerSlot } from "@/components/ads/BannerSlot";
import { useSiteConfig } from "@/hooks/useSiteConfig";

const contactSchema = z.object({
  name: z.string().min(2, "Név kötelező"),
  email: z.string().email("Érvénytelen email cím"),
  message: z.string().min(10, "Üzenet túl rövid")
});

export function Kontakt({ paused = false }: { paused?: boolean } = {}) {
  const siteConfig = useSiteConfig();
  const [sending, setSending] = useState(false);
  useSeo({
    title: "Kapcsolat – Írjon nekünk",
    description: "Vegye fel velünk a kapcsolatot! Szakmester.hu – Magyarország szakember keresője. Telefon: +36 30 654 7123. Válaszidő: 24 órán belül.",
    keywords: "szakmester kontakt, kapcsolatfelvétel, szakmester telefon, ügyfélszolgálat",
    canonical: "/kontakt",
  });
  const [emblaRef, emblaApi] = useEmblaCarousel({ loop: true, align: "center", dragFree: true });
  
  useEffect(() => {
    if (emblaApi) {
      const autoplay = setInterval(() => {
        emblaApi.scrollNext();
      }, 4000);
      return () => clearInterval(autoplay);
    }
    return undefined;
  }, [emblaApi]);

  const form = useForm<z.infer<typeof contactSchema>>({
    resolver: zodResolver(contactSchema),
    defaultValues: { name: "", email: "", message: "" }
  });

  const onSubmit = async (values: z.infer<typeof contactSchema>) => {
    if (sending) return;
    setSending(true);
    try {
      const endpoint = `${import.meta.env.BASE_URL}php/contact.php`;
      const tokenResponse = await fetch(endpoint, { credentials: "same-origin", cache: "no-store" });
      const token = await tokenResponse.json();
      if (!tokenResponse.ok || !token.csrf) throw new Error(token.error || "Az üzenetküldés átmenetileg nem érhető el.");
      const response = await fetch(endpoint, {
        method: "POST", credentials: "same-origin",
        headers: { "Content-Type": "application/json", "X-CSRF-Token": token.csrf },
        body: JSON.stringify(values),
      });
      const result = await response.json();
      if (!response.ok || result.ok !== true) throw new Error(result.error || "Az üzenet küldése nem sikerült.");
      toast.success(result.message);
      form.reset();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "A küldés nem sikerült; a beírt szöveg megmaradt.");
    } finally { setSending(false); }
  };

  return (
    <div className="flex flex-col w-full">
      {/* Contact Hero Slider */}
      <div className="relative w-full h-[400px] overflow-hidden" ref={emblaRef}>
        <div className="flex h-full touch-pan-y">
          {[1, 2].map((i) => (
            <div key={i} className="flex-[0_0_100%] min-w-0 relative h-full">
              <img 
                src={`${import.meta.env.BASE_URL}images/contact-${i}.png`} 
                alt={`Kapcsolat ${i}`} 
                className="w-full h-full object-cover brightness-[0.6] transition-transform duration-10000 hover:scale-110"
              />
            </div>
          ))}
        </div>
        <div className="absolute inset-0 flex flex-col items-center justify-center text-white z-10 pointer-events-none">
          <h1 className="text-4xl md:text-6xl font-extrabold mb-4 drop-shadow-lg text-center">Kapcsolat</h1>
          <p className="text-xl max-w-xl text-center drop-shadow-md">Kérdése van? Segítünk! Lépjen velünk kapcsolatba az alábbi elérhetőségeken.</p>
        </div>
      </div>

      <BannerSlot slot="middle" />
      <div className="container mx-auto px-4 py-16">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 max-w-5xl mx-auto">
          {/* Contact Info */}
          <div className="flex flex-col gap-8">
            <div>
              <h2 className="text-3xl font-bold text-primary mb-6">Elérhetőségeink</h2>
              <div className="space-y-6">
                <div className="flex items-start gap-4">
                  <div className="bg-blue-50 p-3 rounded-full text-primary shrink-0"><MapPin className="w-6 h-6"/></div>
                  <div>
                    <h3 className="font-bold text-lg">Központ</h3>
                    <p className="text-muted-foreground">{/^(1111 Budapest, (Példa|Szakmester) utca 1\.?)$/i.test(siteConfig.address.trim())
                      ? "A központ pontos címe nincs megadva."
                      : siteConfig.address}</p>
                  </div>
                </div>
                <div className="flex items-start gap-4">
                  <div className="bg-blue-50 p-3 rounded-full text-primary shrink-0"><Phone className="w-6 h-6"/></div>
                  <div>
                    <h3 className="font-bold text-lg">Telefon</h3>
                    <p className="text-muted-foreground"><a href={siteConfig.phoneHref}>{siteConfig.phone}</a><br/>H-P: 08:00 - 18:00</p>
                  </div>
                </div>
                <div className="flex items-start gap-4">
                  <div className="bg-blue-50 p-3 rounded-full text-primary shrink-0"><Mail className="w-6 h-6"/></div>
                  <div>
                    <h3 className="font-bold text-lg">Email</h3>
                    <p className="text-muted-foreground"><a href={`mailto:${siteConfig.email}`}>{siteConfig.email}</a><br/><a href="mailto:support@szakmester.hu">support@szakmester.hu</a></p>
                  </div>
                </div>
              </div>
            </div>

            <div>
              <h3 className="text-xl font-bold mb-4">Kövess minket</h3>
              <div className="flex items-center gap-4">
                {[
                  { label: "Facebook", href: siteConfig.facebook, Icon: SiFacebook },
                  { label: "Instagram", href: siteConfig.instagram, Icon: SiInstagram },
                  { label: "YouTube", href: siteConfig.youtube, Icon: SiYoutube },
                  { label: "TikTok", href: siteConfig.tiktok, Icon: SiTiktok },
                ].map(({ label, href, Icon }) => href
                  ? <a key={label} href={href} target="_blank" rel="noopener noreferrer" aria-label={label} className="bg-muted p-3 rounded-full hover:bg-primary hover:text-white transition-colors"><Icon className="w-6 h-6"/></a>
                  : <button key={label} type="button" disabled aria-label={`${label} – nincs beállított hivatkozás`} className="bg-muted p-3 rounded-full opacity-50"><Icon className="w-6 h-6"/></button>)}
              </div>
            </div>
          </div>

          {/* Contact Form */}
          <div className="bg-card border shadow-xl rounded-2xl p-8">
             <h2 className="text-2xl font-bold text-primary mb-6">Írjon nekünk üzenetet</h2>
              {paused && (
                <div className="space-y-5">
                  <p className="text-slate-600">Kérdését az alábbi űrlapon vagy közvetlenül e-mailben is elküldheti.</p>
                  <a href={`mailto:${siteConfig.email}`} className="inline-flex rounded-xl bg-[#1e3a8a] px-6 py-3 font-bold text-white hover:bg-[#0f1f4a]">E-mail küldése</a>
                </div>
              )}
              <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6 text-slate-900 hu-contact-readable">
                  <fieldset disabled={sending} className="space-y-6">
                  <FormField control={form.control} name="name" render={({field}) => (
                    <FormItem><FormLabel>Teljes Név</FormLabel><FormControl><Input {...field} className="h-12 bg-muted/50"/></FormControl><FormMessage/></FormItem>
                  )} />
                  <FormField control={form.control} name="email" render={({field}) => (
                    <FormItem><FormLabel>Email Cím</FormLabel><FormControl><Input type="email" {...field} className="h-12 bg-muted/50"/></FormControl><FormMessage/></FormItem>
                  )} />
                  <FormField control={form.control} name="message" render={({field}) => (
                    <FormItem><FormLabel>Üzenet</FormLabel><FormControl><textarea {...field} className="flex w-full rounded-md border border-input bg-muted/50 px-3 py-2 text-sm shadow-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50 min-h-[150px]"/></FormControl><FormMessage/></FormItem>
                  )} />
                  <Button type="submit" size="lg" className="w-full h-14 text-lg font-bold">Üzenet küldése</Button>
                  </fieldset>
                </form>
              </Form>
          </div>
        </div>
      </div>
    </div>
  );
}
