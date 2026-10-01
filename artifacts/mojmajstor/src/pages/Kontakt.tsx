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
  name: z.string().min(2, "Ime je obavezno"),
  email: z.string().email("Nevažeća email adresa"),
  message: z.string().min(10, "Poruka je prekratka")
});

export function Kontakt() {
  useSeo({
    title: "Kontakt – Pišite nam",
    description: "Kontaktirajte nas! MojMajstor.eu – #1 balkanski portal za traženje majstora. Telefon: +385 1 234 5678. Odgovaramo u roku 24 sata.",
    keywords: "mojmajstor kontakt, kontaktiranje, majstor telefon, korisnička podrška",
    canonical: "/kontakt",
  });
  const [emblaRef, emblaApi] = useEmblaCarousel({ loop: true, align: "center", dragFree: true });
  
  useEffect(() => {
    if (!emblaApi) return undefined;
    const autoplay = setInterval(() => {
      emblaApi.scrollNext();
    }, 4000);
    return () => clearInterval(autoplay);
  }, [emblaApi]);

  const form = useForm<z.infer<typeof contactSchema>>({
    resolver: zodResolver(contactSchema),
    defaultValues: { name: "", email: "", message: "" }
  });

  const onSubmit = (_values: z.infer<typeof contactSchema>) => {
    toast.success("Poruka uspješno poslana! Naš suradnik uskoro će vas kontaktirati.");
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
          <p className="text-xl max-w-xl text-center drop-shadow-md">Imate pitanje? Pomažemo! Kontaktirajte nas na sljedećim kontaktima.</p>
        </div>
      </div>

      <div className="container mx-auto px-4 py-16">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 max-w-5xl mx-auto">
          {/* Contact Info */}
          <div className="flex flex-col gap-8">
            <div>
              <h2 className="text-3xl font-bold text-primary mb-6">Naši kontakti</h2>
              <div className="space-y-6">
                <div className="flex items-start gap-4">
                  <div className="bg-blue-50 p-3 rounded-full text-primary shrink-0"><MapPin className="w-6 h-6"/></div>
                  <div>
                    <h3 className="font-bold text-lg">Sjedište</h3>
                    <p className="text-muted-foreground">10000 Zagreb, Primjer ulica 1.<br/>Hrvatska</p>
                  </div>
                </div>
                <div className="flex items-start gap-4">
                  <div className="bg-blue-50 p-3 rounded-full text-primary shrink-0"><Phone className="w-6 h-6"/></div>
                  <div>
                    <h3 className="font-bold text-lg">Telefon</h3>
                    <p className="text-muted-foreground">+385 1 234 5678<br/>Po-Pe: 08:00 - 18:00</p>
                  </div>
                </div>
                <div className="flex items-start gap-4">
                  <div className="bg-blue-50 p-3 rounded-full text-primary shrink-0"><Mail className="w-6 h-6"/></div>
                  <div>
                    <h3 className="font-bold text-lg">Email</h3>
                    <p className="text-muted-foreground">info@mojmajstor.eu<br/>support@mojmajstor.eu</p>
                  </div>
                </div>
              </div>
            </div>

            <div>
              <h3 className="text-xl font-bold mb-4">Pratite nas</h3>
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
             <h2 className="text-2xl font-bold text-primary mb-6">Pošaljite nam poruku</h2>
             <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                  <FormField control={form.control} name="name" render={({field}) => (
                    <FormItem><FormLabel>Puno ime</FormLabel><FormControl><Input {...field} className="h-12 bg-muted/50"/></FormControl><FormMessage/></FormItem>
                  )} />
                  <FormField control={form.control} name="email" render={({field}) => (
                    <FormItem><FormLabel>Email adresa</FormLabel><FormControl><Input type="email" {...field} className="h-12 bg-muted/50"/></FormControl><FormMessage/></FormItem>
                  )} />
                  <FormField control={form.control} name="message" render={({field}) => (
                    <FormItem><FormLabel>Poruka</FormLabel><FormControl><textarea {...field} className="flex w-full rounded-md border border-input bg-muted/50 px-3 py-2 text-sm shadow-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50 min-h-[150px]"/></FormControl><FormMessage/></FormItem>
                  )} />
                  <Button type="submit" size="lg" className="w-full h-14 text-lg font-bold">Pošalji poruku</Button>
                </form>
             </Form>
          </div>
        </div>
      </div>
    </div>
  );
}
