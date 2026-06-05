import { useState, useRef } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, Banner } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { useToast } from "@/hooks/use-toast";
import { Trash, Upload } from "lucide-react";

export default function BannersTab() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const formRef = useRef<HTMLFormElement>(null);
  const [uploading, setUploading] = useState(false);

  const { data: banners, isLoading } = useQuery({
    queryKey: ["banners"],
    queryFn: api.getBanners,
  });

  const createMutation = useMutation({
    mutationFn: ({ file, type, link, alt }: { file: File, type: "leaderboard"|"rectangle", link: string, alt: string }) => 
      api.createBanner(file, type, link, alt),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["banners"] });
      queryClient.invalidateQueries({ queryKey: ["stats"] });
      toast({ title: "Banner feltöltve" });
      formRef.current?.reset();
    },
    onSettled: () => setUploading(false)
  });

  const toggleMutation = useMutation({
    mutationFn: ({ id, active }: { id: string; active: boolean }) => api.updateBanner(id, { active }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["banners"] })
  });

  const deleteMutation = useMutation({
    mutationFn: api.deleteBanner,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["banners"] });
      queryClient.invalidateQueries({ queryKey: ["stats"] });
      toast({ title: "Banner törölve" });
    }
  });

  const handleUpload = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const file = fd.get("image") as File;
    const type = fd.get("type") as "leaderboard"|"rectangle";
    const link = fd.get("link") as string;
    const alt = fd.get("alt") as string;

    if (!file || file.size === 0) {
      toast({ title: "Válassz képet!", variant: "destructive" });
      return;
    }

    setUploading(true);
    createMutation.mutate({ file, type, link, alt });
  };

  return (
    <div className="space-y-8">
      <Card>
        <CardContent className="pt-6">
          <form ref={formRef} onSubmit={handleUpload} className="space-y-4">
            <h3 className="font-semibold text-lg">Új Banner Feltöltése</h3>
            <div className="grid md:grid-cols-2 gap-6">
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label>Kép fájl *</Label>
                  <Input type="file" name="image" accept="image/*" required />
                </div>
                <div className="space-y-2">
                  <Label>Típus *</Label>
                  <RadioGroup name="type" defaultValue="leaderboard" className="flex gap-4">
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="leaderboard" id="t1" />
                      <Label htmlFor="t1">Leaderboard (728x90)</Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="rectangle" id="t2" />
                      <Label htmlFor="t2">Rectangle (300x250)</Label>
                    </div>
                  </RadioGroup>
                </div>
              </div>
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label>Cél URL (Opcionális)</Label>
                  <Input name="link" placeholder="https://" />
                </div>
                <div className="space-y-2">
                  <Label>Alt szöveg</Label>
                  <Input name="alt" placeholder="Kép leírása" />
                </div>
              </div>
            </div>
            <Button type="submit" disabled={uploading}>
              {uploading ? "Feltöltés..." : <><Upload className="w-4 h-4 mr-2" /> Feltöltés</>}
            </Button>
          </form>
        </CardContent>
      </Card>

      <div>
        <h2 className="text-xl font-bold mb-4">Aktív és korábbi bannerek</h2>
        {isLoading ? (
          <div className="flex justify-center"><div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full" /></div>
        ) : (
          <div className="grid gap-6">
            {banners?.map(banner => (
              <Card key={banner.id} className="overflow-hidden">
                <div className="flex flex-col md:flex-row">
                  <div className={`bg-muted flex items-center justify-center p-4 border-r ${banner.type === 'leaderboard' ? 'md:w-2/3' : 'md:w-1/3'}`}>
                    <img src={banner.image} alt={banner.alt || "Banner"} className="max-h-32 object-contain" />
                  </div>
                  <div className="p-4 flex-1 flex flex-col justify-between">
                    <div>
                      <div className="flex justify-between items-start mb-2">
                        <Badge variant={banner.type === 'leaderboard' ? 'default' : 'secondary'}>{banner.type}</Badge>
                        <div className="flex items-center gap-2">
                          <Label htmlFor={`active-${banner.id}`}>Aktív</Label>
                          <Switch 
                            id={`active-${banner.id}`} 
                            checked={banner.active}
                            onCheckedChange={(val) => toggleMutation.mutate({ id: banner.id, active: val })}
                          />
                        </div>
                      </div>
                      {banner.link && <a href={banner.link} target="_blank" rel="noreferrer" className="text-sm text-blue-500 hover:underline break-all">{banner.link}</a>}
                      {banner.alt && <p className="text-sm text-muted-foreground mt-1">{banner.alt}</p>}
                    </div>
                    <div className="flex justify-between items-center mt-4">
                      <span className="text-xs text-muted-foreground">Feltöltve: {new Date(banner.createdAt).toLocaleDateString()}</span>
                      <Button variant="ghost" size="sm" className="text-destructive" onClick={() => deleteMutation.mutate(banner.id)}>
                        <Trash className="w-4 h-4 mr-2" /> Törlés
                      </Button>
                    </div>
                  </div>
                </div>
              </Card>
            ))}
            {banners?.length === 0 && <div className="text-center py-8 text-muted-foreground">Nincsenek feltöltött bannerek.</div>}
          </div>
        )}
      </div>
    </div>
  );
}