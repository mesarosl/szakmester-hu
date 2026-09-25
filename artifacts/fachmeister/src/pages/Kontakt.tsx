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
import { useEffect } from "react";

const contactSchema = z.object({
  name: z.string().min(2, "Name ist erforderlich"),
  email: z.string().email("Ungültige E-Mail-Adresse"),
  message: z.string().min(10, "Nachricht zu kurz (mindestens 10 Zeichen)")
});

export function Kontakt() {
  useSeo({
    title: "Kontakt – Schreiben Sie uns | Fachmeister.eu",
    description: "Nehmen Sie Kontakt mit uns auf! Fachmeister.eu – Österreichs & Deutschlands Handwerker-Portal. Telefon: +43 1 234 5678. Antwortzeit: innerhalb von 24 Stunden.",
    keywords: "fachmeister kontakt, kontaktformular, fachmeister telefon, kundendienst",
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

  const onSubmit = (_values: z.infer<typeof contactSchema>) => {
    toast.success("Nachricht erfolgreich gesendet! Unser Mitarbeiter wird sich in Kürze bei Ihnen melden.");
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
                alt={`Kontakt ${i}`} 
                className="w-full h-full object-cover brightness-[0.6] transition-transform duration-10000 hover:scale-110"
              />
            </div>
          ))}
        </div>
        <div className="absolute inset-0 flex flex-col items-center justify-center text-white z-10 pointer-events-none">
          <h1 className="text-4xl md:text-6xl font-extrabold mb-4 drop-shadow-lg text-center">Kontakt</h1>
          <p className="text-xl max-w-xl text-center drop-shadow-md">Haben Sie Fragen? Wir helfen Ihnen! Nehmen Sie über die folgenden Kontaktdaten Kontakt mit uns auf.</p>
        </div>
      </div>

      <div className="container mx-auto px-4 py-16">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 max-w-5xl mx-auto">
          {/* Contact Info */}
          <div className="flex flex-col gap-8">
            <div>
              <h2 className="text-3xl font-bold text-primary mb-6">Kontaktdaten</h2>
              <div className="space-y-6">
                <div className="flex items-start gap-4">
                  <div className="bg-blue-50 p-3 rounded-full text-primary shrink-0"><MapPin className="w-6 h-6"/></div>
                  <div>
                    <h3 className="font-bold text-lg">Büro</h3>
                    <p className="text-muted-foreground">1010 Wien, Fachmeister Straße 1.<br/>Österreich</p>
                  </div>
                </div>
                <div className="flex items-start gap-4">
                  <div className="bg-blue-50 p-3 rounded-full text-primary shrink-0"><Phone className="w-6 h-6"/></div>
                  <div>
                    <h3 className="font-bold text-lg">Telefon</h3>
                    <p className="text-muted-foreground"><a href="tel:+4312345678" className="hover:text-primary">+43 1 234 5678</a><br/>Mo–Fr: 08:00 – 18:00 Uhr</p>
                  </div>
                </div>
                <div className="flex items-start gap-4">
                  <div className="bg-blue-50 p-3 rounded-full text-primary shrink-0"><Mail className="w-6 h-6"/></div>
                  <div>
                    <h3 className="font-bold text-lg">E-Mail</h3>
                    <p className="text-muted-foreground"><a href="mailto:info@fachmeister.eu" className="hover:text-primary">info@fachmeister.eu</a></p>
                  </div>
                </div>
                <div className="flex items-start gap-4">
                  <div className="bg-blue-50 p-3 rounded-full text-primary shrink-0"><Clock className="w-6 h-6"/></div>
                  <div>
                    <h3 className="font-bold text-lg">Antwortzeit</h3>
                    <p className="text-muted-foreground">Innerhalb von 24 Stunden<br/>an Werktagen</p>
                  </div>
                </div>
              </div>
            </div>

            <div>
              <h3 className="text-xl font-bold mb-4">Folgen Sie uns</h3>
              <div className="flex items-center gap-4">
                <a href="#" className="bg-muted p-3 rounded-full hover:bg-primary hover:text-white transition-colors"><SiFacebook className="w-6 h-6"/></a>
                <a href="#" className="bg-muted p-3 rounded-full hover:bg-primary hover:text-white transition-colors"><SiInstagram className="w-6 h-6"/></a>
                <a href="#" className="bg-muted p-3 rounded-full hover:bg-primary hover:text-white transition-colors"><SiYoutube className="w-6 h-6"/></a>
                <a href="#" className="bg-muted p-3 rounded-full hover:bg-primary hover:text-white transition-colors"><SiTiktok className="w-6 h-6"/></a>
              </div>
            </div>
          </div>

          {/* Contact Form */}
          <div className="bg-card border shadow-xl rounded-2xl p-8">
             <h2 className="text-2xl font-bold text-primary mb-6">Schreiben Sie uns eine Nachricht</h2>
             <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                  <FormField control={form.control} name="name" render={({field}) => (
                    <FormItem><FormLabel>Vollständiger Name</FormLabel><FormControl><Input {...field} placeholder="Max Mustermann" className="h-12 bg-muted/50"/></FormControl><FormMessage/></FormItem>
                  )} />
                  <FormField control={form.control} name="email" render={({field}) => (
                    <FormItem><FormLabel>E-Mail-Adresse</FormLabel><FormControl><Input type="email" {...field} placeholder="max@beispiel.at" className="h-12 bg-muted/50"/></FormControl><FormMessage/></FormItem>
                  )} />
                  <FormField control={form.control} name="message" render={({field}) => (
                    <FormItem><FormLabel>Nachricht</FormLabel><FormControl><textarea {...field} placeholder="Ihre Nachricht..." className="flex w-full rounded-md border border-input bg-muted/50 px-3 py-2 text-sm shadow-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50 min-h-[150px]"/></FormControl><FormMessage/></FormItem>
                  )} />
                  <Button type="submit" size="lg" className="w-full h-14 text-lg font-bold">Nachricht senden</Button>
                </form>
             </Form>
          </div>
        </div>
      </div>
    </div>
  );
}
