import { useState } from "react";
import { useListJobs, useCreateJob } from "@workspace/api-client-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { MapPin, Calendar, User, Search, PlusCircle } from "lucide-react";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import type { Job } from "@workspace/api-client-react";

import { Link } from "wouter";

function JobCard({ job }: { job: Job }) {
  return (
    <Card className="hover:border-primary/50 transition-colors">
      <CardHeader className="pb-3 border-b border-border/50 bg-secondary/20">
        <div className="flex justify-between items-start gap-4">
          <div>
            <h3 className="font-bold text-lg text-primary">{job.title}</h3>
            <Badge variant="outline" className="mt-2">{job.category}</Badge>
          </div>
          <div className="text-right shrink-0">
             <div className="flex items-center gap-1 text-sm font-medium text-destructive">
               <Calendar className="w-4 h-4" />
               Határidő: {new Date(job.deadline).toLocaleDateString('hu-HU')}
             </div>
          </div>
        </div>
      </CardHeader>
      <CardContent className="pt-4">
        <p className="text-muted-foreground text-sm line-clamp-3 mb-4">{job.description}</p>
        <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-foreground font-medium">
          <div className="flex items-center gap-1">
            <MapPin className="w-4 h-4 text-muted-foreground" />
            {job.city}, {job.county} megye
          </div>
          <div className="flex items-center gap-1">
            <User className="w-4 h-4 text-muted-foreground" />
            {job.posterName}
          </div>
        </div>
        <div className="mt-6 flex justify-end">
          <Link href={`/munkaborze/${job.id}`}>
            <Button variant="secondary" className="font-bold">Érdekel a munka</Button>
          </Link>
        </div>
      </CardContent>
    </Card>
  );
}

const jobSchema = z.object({
  title: z.string().min(5, "Minimum 5 karakter"),
  description: z.string().min(10, "Részletes leírás szükséges"),
  category: z.string().min(2, "Kategória megadása kötelező"),
  city: z.string().min(2, "Település kötelező"),
  county: z.string().min(2, "Megye kötelező"),
  startDate: z.string().min(1, "Dátum kötelező"),
  deadline: z.string().min(1, "Dátum kötelező"),
  posterName: z.string().min(2, "Név kötelező"),
  phone: z.string().min(6, "Telefonszám kötelező")
});

export function Munkaborze() {
  const [searchCity, setSearchCity] = useState("");
  const [adRefreshKey, setAdRefreshKey] = useState(0);
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  const { data: jobs = [], isLoading, refetch } = useListJobs({
    city: searchCity || undefined
  });

  const createJob = useCreateJob();
  const form = useForm<z.infer<typeof jobSchema>>({
    resolver: zodResolver(jobSchema),
    defaultValues: {
      title: "", description: "", category: "", city: "", county: "", startDate: "", deadline: "", posterName: "", phone: ""
    }
  });

  const onSubmit = (values: z.infer<typeof jobSchema>) => {
    createJob.mutate(values, {
      onSuccess: () => {
        toast.success("Sikeresen meghirdetve!");
        setIsDialogOpen(false);
        form.reset();
        refetch();
      },
      onError: () => toast.error("Hiba történt a feladás során.")
    });
  };

  const triggerAdRefresh = () => setAdRefreshKey(prev => prev + 1);

  return (
    <div className="container mx-auto px-4 py-8 flex flex-col lg:flex-row gap-8">
      {/* 2/3 Main Content */}
      <div className="w-full lg:w-2/3 flex flex-col gap-6">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="text-3xl font-bold text-primary mb-2">Munkabörze</h1>
            <p className="text-muted-foreground">Aktuális munkalehetőségek szakemberek számára.</p>
          </div>
          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button size="lg" className="font-bold shadow-md hover:shadow-lg transition-shadow">
                <PlusCircle className="w-5 h-5 mr-2" /> Munkát hirdetek
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle className="text-2xl text-primary font-bold">Új munka meghirdetése</DialogTitle>
              </DialogHeader>
              <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 pt-4">
                  <div className="grid grid-cols-2 gap-4">
                    <FormField control={form.control} name="title" render={({field}) => (
                      <FormItem className="col-span-2"><FormLabel>Munka megnevezése</FormLabel><FormControl><Input {...field}/></FormControl><FormMessage/></FormItem>
                    )} />
                    <FormField control={form.control} name="category" render={({field}) => (
                      <FormItem><FormLabel>Kategória</FormLabel><FormControl><Input {...field} placeholder="pl. Kőműves"/></FormControl><FormMessage/></FormItem>
                    )} />
                    <FormField control={form.control} name="city" render={({field}) => (
                      <FormItem><FormLabel>Település</FormLabel><FormControl><Input {...field}/></FormControl><FormMessage/></FormItem>
                    )} />
                    <FormField control={form.control} name="county" render={({field}) => (
                      <FormItem><FormLabel>Megye</FormLabel><FormControl><Input {...field}/></FormControl><FormMessage/></FormItem>
                    )} />
                    <FormField control={form.control} name="posterName" render={({field}) => (
                      <FormItem><FormLabel>Megrendelő Neve</FormLabel><FormControl><Input {...field}/></FormControl><FormMessage/></FormItem>
                    )} />
                    <FormField control={form.control} name="phone" render={({field}) => (
                      <FormItem><FormLabel>Telefonszám</FormLabel><FormControl><Input {...field}/></FormControl><FormMessage/></FormItem>
                    )} />
                    <FormField control={form.control} name="startDate" render={({field}) => (
                      <FormItem><FormLabel>Kezdés dátuma</FormLabel><FormControl><Input type="date" {...field}/></FormControl><FormMessage/></FormItem>
                    )} />
                    <FormField control={form.control} name="deadline" render={({field}) => (
                      <FormItem><FormLabel>Határidő</FormLabel><FormControl><Input type="date" {...field}/></FormControl><FormMessage/></FormItem>
                    )} />
                    <FormField control={form.control} name="description" render={({field}) => (
                      <FormItem className="col-span-2"><FormLabel>Részletes leírás</FormLabel><FormControl><textarea className="flex w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50 min-h-[100px]" {...field}/></FormControl><FormMessage/></FormItem>
                    )} />
                  </div>
                  <Button type="submit" className="w-full font-bold text-lg h-12" disabled={createJob.isPending}>
                    {createJob.isPending ? "Mentés..." : "Munka meghirdetése"}
                  </Button>
                </form>
              </Form>
            </DialogContent>
          </Dialog>
        </div>

        <div className="bg-card border shadow-sm rounded-xl p-4 flex gap-4 items-end">
           <div className="flex-1">
             <label className="text-sm font-medium mb-1 block">Keresés helyszín alapján</label>
             <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input 
                  placeholder="Település..." 
                  className="pl-9"
                  value={searchCity}
                  onChange={(e) => setSearchCity(e.target.value)}
                  onBlur={triggerAdRefresh}
                />
              </div>
           </div>
        </div>

        {/* Results */}
        <div className="flex flex-col gap-4">
          {isLoading ? (
            [1, 2, 3].map(i => <div key={i} className="h-[200px] bg-muted animate-pulse rounded-lg"/>)
          ) : jobs.length > 0 ? (
            jobs.map(job => <JobCard key={job.id} job={job} />)
          ) : (
             <div className="text-center py-12 bg-muted/30 rounded-xl border border-dashed">
               <p className="text-muted-foreground text-lg mb-4">Jelenleg nincs a keresésnek megfelelő munka.</p>
               <Button onClick={() => setIsDialogOpen(true)}>Első munka feladása</Button>
             </div>
          )}
        </div>
      </div>

      {/* 1/3 Sidebar */}
      <div className="w-full lg:w-1/3">
        <div className="sticky top-24 flex flex-col gap-6" key={adRefreshKey}>
          <div className="w-full h-[600px] bg-muted/50 rounded-xl border-2 border-dashed flex items-center justify-center relative overflow-hidden animate-in fade-in duration-500">
            <div className="text-center p-6">
              <span className="block font-black text-muted-foreground/30 text-2xl tracking-widest rotate-[-90deg] absolute left-0 top-1/2 -translate-y-1/2 -translate-x-1/2 origin-center">HIRDETÉS</span>
              <p className="text-muted-foreground font-medium">Függőleges Banner<br/>300x600</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
