import { useParams } from "wouter";
import { useGetJob } from "@workspace/api-client-react";
import { MapPin, Calendar, User, Phone, Mail, Clock } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

export function JobDetail() {
  const params = useParams();
  const id = parseInt(params.id || "0", 10);

  const { data: job, isLoading } = useGetJob(id, { query: { enabled: !!id } });

  if (isLoading) {
    return <div className="container mx-auto px-4 py-12 flex justify-center"><div className="animate-pulse h-96 w-full max-w-3xl bg-muted rounded-xl"></div></div>;
  }

  if (!job) {
    return <div className="container mx-auto px-4 py-12 text-center text-xl font-bold">Munka nem található.</div>;
  }

  return (
    <div className="container mx-auto px-4 py-12">
      <div className="max-w-4xl mx-auto bg-card border shadow-lg rounded-2xl overflow-hidden">
        
        <div className="bg-primary p-8 text-primary-foreground">
          <Badge variant="secondary" className="bg-white/20 text-white border-none hover:bg-white/30 mb-4">{job.category}</Badge>
          <h1 className="text-3xl sm:text-4xl font-extrabold mb-4">{job.title}</h1>
          <div className="flex flex-wrap gap-6 text-sm font-medium text-white/80">
            <div className="flex items-center gap-2">
              <MapPin className="w-5 h-5" />
              <span>{job.city}, {job.county} megye</span>
            </div>
            <div className="flex items-center gap-2 text-[#febb02]">
              <Clock className="w-5 h-5" />
              <span>Határidő: {new Date(job.deadline).toLocaleDateString('hu-HU')}</span>
            </div>
          </div>
        </div>

        <div className="p-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="md:col-span-2">
              <h2 className="text-2xl font-bold mb-4">Munka leírása</h2>
              <div className="prose max-w-none text-muted-foreground">
                <p className="whitespace-pre-wrap leading-relaxed text-lg">{job.description}</p>
              </div>

              {job.images && job.images.length > 0 && (
                <div className="mt-8">
                  <h3 className="text-xl font-bold mb-4">Csatolt képek</h3>
                  <div className="flex gap-4 overflow-x-auto pb-4">
                    {job.images.map((img, idx) => (
                      <img key={idx} src={img} alt="Munka kép" className="h-40 rounded-lg object-cover border" />
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="md:col-span-1">
              <div className="bg-secondary/30 rounded-xl p-6 border">
                <h3 className="font-bold text-lg mb-4">Megrendelő adatai</h3>
                <div className="space-y-4">
                  <div className="flex items-center gap-3">
                    <div className="bg-background p-2 rounded-full border"><User className="w-5 h-5 text-muted-foreground"/></div>
                    <span className="font-medium">{job.posterName}</span>
                  </div>
                  {job.phone && (
                    <div className="flex items-center gap-3">
                      <div className="bg-background p-2 rounded-full border"><Phone className="w-5 h-5 text-primary"/></div>
                      <a href={`tel:${job.phone}`} className="font-bold text-primary hover:underline">{job.phone}</a>
                    </div>
                  )}
                  {job.email && (
                    <div className="flex items-center gap-3">
                      <div className="bg-background p-2 rounded-full border"><Mail className="w-5 h-5 text-primary"/></div>
                      <a href={`mailto:${job.email}`} className="text-primary hover:underline break-all">{job.email}</a>
                    </div>
                  )}
                </div>

                <div className="mt-8 pt-6 border-t">
                  <Button className="w-full h-12 text-lg font-bold">Jelentkezem a munkára</Button>
                </div>
              </div>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
