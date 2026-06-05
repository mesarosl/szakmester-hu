import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, Store, COUNTIES } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { Plus, Edit, Trash, Upload } from "lucide-react";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";

export default function StoresTab() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [open, setOpen] = useState(false);
  const [editingStore, setEditingStore] = useState<Store | null>(null);

  const { data: stores, isLoading } = useQuery({
    queryKey: ["stores"],
    queryFn: api.getStores,
  });

  const createMutation = useMutation({
    mutationFn: api.createStore,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["stores"] });
      queryClient.invalidateQueries({ queryKey: ["stats"] });
      toast({ title: "Sikeres mentés" });
      setOpen(false);
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: number; data: Partial<Store> }) => api.updateStore(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["stores"] });
      toast({ title: "Sikeres frissítés" });
      setOpen(false);
      setEditingStore(null);
    },
  });

  const deleteMutation = useMutation({
    mutationFn: api.deleteStore,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["stores"] });
      queryClient.invalidateQueries({ queryKey: ["stats"] });
      toast({ title: "Törölve" });
    },
  });

  const uploadMutation = useMutation({
    mutationFn: ({ id, file }: { id: number; file: File }) => api.uploadStoreImage(id, file),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["stores"] });
      toast({ title: "Kép feltöltve" });
    },
  });

  const handleSave = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const data = Object.fromEntries(fd.entries()) as any;
    
    if (editingStore) {
      updateMutation.mutate({ id: editingStore.id, data });
    } else {
      createMutation.mutate(data);
    }
  };

  const handleUpload = (id: number, e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      uploadMutation.mutate({ id, file });
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-xl font-bold">Palacsintázók Kezelése</h2>
        <Dialog open={open} onOpenChange={(val) => { setOpen(val); if (!val) setEditingStore(null); }}>
          <DialogTrigger asChild>
            <Button><Plus className="w-4 h-4 mr-2" /> Új Palacsintázó</Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>{editingStore ? "Szerkesztés" : "Új Palacsintázó"}</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSave} className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Név *</Label>
                <Input name="name" defaultValue={editingStore?.name} required />
              </div>
              <div className="space-y-2">
                <Label>Megye *</Label>
                <Select name="county" defaultValue={editingStore?.county} required>
                  <SelectTrigger><SelectValue placeholder="Válassz..." /></SelectTrigger>
                  <SelectContent>
                    {COUNTIES.map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Város *</Label>
                <Input name="city" defaultValue={editingStore?.city} required />
              </div>
              <div className="space-y-2">
                <Label>Cím *</Label>
                <Input name="address" defaultValue={editingStore?.address} required />
              </div>
              <div className="space-y-2">
                <Label>Telefon</Label>
                <Input name="phone" defaultValue={editingStore?.phone} />
              </div>
              <div className="space-y-2">
                <Label>Email</Label>
                <Input type="email" name="email" defaultValue={editingStore?.email} />
              </div>
              <div className="space-y-2">
                <Label>Weboldal</Label>
                <Input name="website" defaultValue={editingStore?.website} />
              </div>
              <div className="space-y-2">
                <Label>Értékelés (pl. 4.8)</Label>
                <Input name="rating" defaultValue={editingStore?.rating} />
              </div>
              <div className="space-y-2">
                <Label>Nyitvatartás</Label>
                <Input name="hours" defaultValue={editingStore?.hours} />
              </div>
              <div className="space-y-2 col-span-2">
                <Label>Leírás *</Label>
                <Textarea name="description" defaultValue={editingStore?.description} required rows={3} />
              </div>
              <div className="space-y-2 col-span-2">
                <Label>Közösségi / Kapcsolat linkek</Label>
                <div className="grid grid-cols-2 gap-2">
                  <Input name="facebook" placeholder="Facebook" defaultValue={editingStore?.facebook} />
                  <Input name="instagram" placeholder="Instagram" defaultValue={editingStore?.instagram} />
                  <Input name="tiktok" placeholder="TikTok" defaultValue={editingStore?.tiktok} />
                  <Input name="whatsapp" placeholder="WhatsApp" defaultValue={editingStore?.whatsapp} />
                  <Input name="viber" placeholder="Viber" defaultValue={editingStore?.viber} />
                </div>
              </div>
              <div className="col-span-2 flex justify-end gap-2 mt-4">
                <Button type="button" variant="outline" onClick={() => setOpen(false)}>Mégsem</Button>
                <Button type="submit" disabled={createMutation.isPending || updateMutation.isPending}>
                  Mentés
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {isLoading ? (
        <div className="flex justify-center p-8"><div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full" /></div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {stores?.map((store) => (
            <Card key={store.id} className="flex flex-col">
              {store.image && (
                <div className="h-48 w-full bg-muted overflow-hidden rounded-t-lg">
                  <img src={store.image} alt={store.name} className="w-full h-full object-cover" />
                </div>
              )}
              <CardHeader>
                <CardTitle className="line-clamp-1">{store.name}</CardTitle>
                <div className="text-sm text-muted-foreground">{store.city}, {store.county}</div>
              </CardHeader>
              <CardContent className="flex-1">
                <p className="text-sm line-clamp-3 mb-4">{store.description}</p>
                <div className="flex flex-wrap gap-2 mt-auto">
                  <Button variant="outline" size="sm" onClick={() => { setEditingStore(store); setOpen(true); }}>
                    <Edit className="w-4 h-4 mr-2" /> Módosít
                  </Button>
                  
                  <div className="relative">
                    <Button variant="outline" size="sm" asChild>
                      <label className="cursor-pointer">
                        <Upload className="w-4 h-4 mr-2" /> Kép
                        <input type="file" className="hidden" accept="image/*" onChange={(e) => handleUpload(store.id, e)} />
                      </label>
                    </Button>
                  </div>

                  <AlertDialog>
                    <AlertDialogTrigger asChild>
                      <Button variant="destructive" size="sm"><Trash className="w-4 h-4" /></Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                      <AlertDialogHeader>
                        <AlertDialogTitle>Biztosan törlöd?</AlertDialogTitle>
                        <AlertDialogDescription>Ez a művelet nem vonható vissza.</AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel>Mégsem</AlertDialogCancel>
                        <AlertDialogAction onClick={() => deleteMutation.mutate(store.id)}>Törlés</AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                </div>
              </CardContent>
            </Card>
          ))}
          {stores?.length === 0 && (
            <div className="col-span-full text-center py-12 text-muted-foreground">Nincs még palacsintázó.</div>
          )}
        </div>
      )}
    </div>
  );
}