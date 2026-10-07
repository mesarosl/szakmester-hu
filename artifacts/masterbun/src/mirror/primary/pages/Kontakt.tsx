import { MapPin, Phone, Mail } from "lucide-react";
import { useSeo } from "@/mirror/primary/hooks/useSeo";
import { Button } from "@/mirror/primary/components/ui/button";
import { Input } from "@/mirror/primary/components/ui/input";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/mirror/primary/components/ui/form";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import { SiFacebook, SiInstagram, SiYoutube, SiTiktok } from "react-icons/si";
import useEmblaCarousel from "embla-carousel-react";
import { useEffect } from "react";
import { BannerSlot } from "@/mirror/primary/components/ads/BannerSlot";
import { useSiteConfig } from "@/mirror/primary/hooks/useSiteConfig";

const contactSchema = z.object({
  name: z.string().min(2, "Numele este obligatoriu."),
  email: z.string().email("Introduceți o adresă de e-mail validă."),
  message: z.string().min(10, "Mesajul trebuie să aibă cel puțin 10 caractere.")
});

export function Kontakt({ paused = false }: { paused?: boolean } = {}) {
  const siteConfig = useSiteConfig();
  useSeo({
    title: "Contact – MasterBun.ro",
    description: "Informații despre contactarea echipei MasterBun.ro.",
    keywords: "contact, MasterBun.ro",
    canonical: "/contact",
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

  const onSubmit = (values: z.infer<typeof contactSchema>) => {
    if (paused) {
      toast.info("Trimiterea mesajelor este suspendată temporar.");
      return;
    }
    toast.success("Mesajul a fost trimis.");
    form.reset();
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
                alt={`Imagine de contact ${i}`}
                className="w-full h-full object-cover brightness-[0.6] transition-transform duration-10000 hover:scale-110"
              />
            </div>
          ))}
        </div>
        <div className="absolute inset-0 flex flex-col items-center justify-center text-white z-10 pointer-events-none">
          <h1 className="text-4xl md:text-6xl font-extrabold mb-4 drop-shadow-lg text-center">Contact</h1>
          <p className="text-xl max-w-xl text-center drop-shadow-md">Informații despre contact și disponibilitatea serviciilor.</p>
        </div>
      </div>

      <BannerSlot slot="middle" />
      <div className="container mx-auto px-4 py-16">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 max-w-5xl mx-auto">
          {/* Contact Info */}
          <div className="flex flex-col gap-8">
            <div>
                <h2 className="text-3xl font-bold text-primary mb-6">Date de contact</h2>
              <div className="space-y-6">
                {siteConfig.address && <div className="flex items-start gap-4">
                  <div className="bg-blue-50 p-3 rounded-full text-primary shrink-0"><MapPin className="w-6 h-6"/></div>
                  <div>
                    <h3 className="font-bold text-lg">Adresă</h3>
                    <p className="text-muted-foreground">{siteConfig.address}</p>
                  </div>
                </div>}
                {siteConfig.phone && <div className="flex items-start gap-4">
                  <div className="bg-blue-50 p-3 rounded-full text-primary shrink-0"><Phone className="w-6 h-6"/></div>
                  <div>
                    <h3 className="font-bold text-lg">Telefon</h3>
                    <p className="text-muted-foreground"><a href={siteConfig.phoneHref}>{siteConfig.phone}</a></p>
                  </div>
                </div>}
                {siteConfig.email && <div className="flex items-start gap-4">
                  <div className="bg-blue-50 p-3 rounded-full text-primary shrink-0"><Mail className="w-6 h-6"/></div>
                  <div>
                    <h3 className="font-bold text-lg">Email</h3>
                    <p className="text-muted-foreground"><a href={`mailto:${siteConfig.email}`}>{siteConfig.email}</a></p>
                  </div>
                </div>}
                {!siteConfig.address && !siteConfig.phone && !siteConfig.email && (
                  <p className="text-muted-foreground">Nu sunt publicate date directe de contact.</p>
                )}
              </div>
            </div>

            <div>
              <h3 className="text-xl font-bold mb-4">Urmărește-ne</h3>
              <div className="flex items-center gap-4">
                {[
                  { label: "Facebook", href: siteConfig.facebook, Icon: SiFacebook },
                  { label: "Instagram", href: siteConfig.instagram, Icon: SiInstagram },
                  { label: "YouTube", href: siteConfig.youtube, Icon: SiYoutube },
                  { label: "TikTok", href: siteConfig.tiktok, Icon: SiTiktok },
                ].map(({ label, href, Icon }) => href
                  ? <a key={label} href={href} target="_blank" rel="noopener noreferrer" aria-label={label} className="bg-muted p-3 rounded-full hover:bg-primary hover:text-white transition-colors"><Icon className="w-6 h-6"/></a>
                  : <button key={label} type="button" disabled aria-label={`${label} – link indisponibil`} className="bg-muted p-3 rounded-full opacity-50"><Icon className="w-6 h-6"/></button>)}
              </div>
            </div>
          </div>

          {/* Contact Form */}
          <div className="bg-card border shadow-xl rounded-2xl p-8">
             <h2 className="text-2xl font-bold text-primary mb-6">Trimiteți un mesaj</h2>
              {paused && (
                <div className="space-y-5">
                  <p className="text-slate-600">Formularul public nu este disponibil momentan.</p>
                  {siteConfig.email && <a href={`mailto:${siteConfig.email}`} className="inline-flex rounded-xl bg-[#1e3a8a] px-6 py-3 font-bold text-white hover:bg-[#0f1f4a]">Trimiteți un e-mail</a>}
                </div>
              )}
              <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                  <fieldset disabled={paused} className="space-y-6">
                  <FormField control={form.control} name="name" render={({field}) => (
                    <FormItem><FormLabel>Nume complet</FormLabel><FormControl><Input {...field} className="h-12 bg-muted/50"/></FormControl><FormMessage/></FormItem>
                  )} />
                  <FormField control={form.control} name="email" render={({field}) => (
                    <FormItem><FormLabel>Adresă de e-mail</FormLabel><FormControl><Input type="email" {...field} className="h-12 bg-muted/50"/></FormControl><FormMessage/></FormItem>
                  )} />
                  <FormField control={form.control} name="message" render={({field}) => (
                    <FormItem><FormLabel>Mesaj</FormLabel><FormControl><textarea {...field} className="flex w-full rounded-md border border-input bg-muted/50 px-3 py-2 text-sm shadow-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50 min-h-[150px]"/></FormControl><FormMessage/></FormItem>
                  )} />
                  <Button type="submit" size="lg" className="w-full h-14 text-lg font-bold">Trimiteți mesajul</Button>
                  </fieldset>
                </form>
              </Form>
          </div>
        </div>
      </div>
    </div>
  );
}
