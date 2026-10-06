import { useEffect, useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, Recipe, RECIPE_CATEGORIES } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useToast } from "@/hooks/use-toast";
import { Plus, Edit, Trash, X } from "lucide-react";

function slugify(text: string) {
  return text.normalize("NFD").replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export default function RecipesTab() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [open, setOpen] = useState(false);
  const [editingRecipe, setEditingRecipe] = useState<Recipe | null>(null);
  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [slugManuallyEdited, setSlugManuallyEdited] = useState(false);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState("");
  useEffect(() => {
    if (!imageFile) { setImagePreview(editingRecipe?.image || ""); return; }
    const url = URL.createObjectURL(imageFile);
    setImagePreview(url);
    return () => URL.revokeObjectURL(url);
  }, [imageFile, editingRecipe?.image]);

  // Dynamic lists states
  const [ingredients, setIngredients] = useState<string[]>([]);
  const [steps, setSteps] = useState<string[]>([]);

  const { data: recipes, isLoading } = useQuery({
    queryKey: ["recipes"],
    queryFn: api.getRecipes,
  });

  const saveMutation = useMutation({
    mutationFn: async ({ data, file, recipe }: { data: Partial<Recipe>; file: File | null; recipe: Recipe | null }) => {
      const saved = recipe
        ? await api.updateRecipe(recipe.id, data)
        : await api.createRecipe({ ...data, image: "" } as Omit<Recipe, "id">);
      // Keep the new ID if uploading fails, so retry updates rather than creating a duplicate.
      setEditingRecipe(saved);
      if (file) {
        const { url } = await api.uploadRecipeImage(saved.id, file);
        return { ...saved, image: url };
      }
      return saved;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["recipes"] });
      queryClient.invalidateQueries({ queryKey: ["stats"] });
      toast({ title: "Recept mentve" });
      setOpen(false);
      setImageFile(null);
    },
    onError: (error: Error) => {
      queryClient.invalidateQueries({ queryKey: ["recipes"] });
      queryClient.invalidateQueries({ queryKey: ["stats"] });
      toast({ title: "A mentés nem fejeződött be", description: `${error.message} Az űrlap nyitva maradt, újrapróbálhatod.`, variant: "destructive" });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: api.deleteRecipe,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["recipes"] });
      queryClient.invalidateQueries({ queryKey: ["stats"] });
      toast({ title: "Törölve" });
    },
  });

  const handleOpenEdit = (recipe: Recipe) => {
    setImageFile(null);
    setEditingRecipe(recipe);
    setTitle(recipe.title);
    setSlug(recipe.slug);
    setSlugManuallyEdited(true);
    setIngredients(recipe.ingredients || []);
    setSteps(recipe.steps || []);
    setOpen(true);
  };

  const handleOpenNew = () => {
    setImageFile(null);
    setEditingRecipe(null);
    setTitle("");
    setSlug("");
    setSlugManuallyEdited(false);
    setIngredients([]);
    setSteps([]);
    setOpen(true);
  };

  const handleSave = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const data: Partial<Recipe> = {
      title: fd.get("title") as string,
      slug: fd.get("slug") as string,
      description: fd.get("description") as string,
      metaDescription: fd.get("metaDescription") as string,
      category: fd.get("category") as string,
      difficulty: fd.get("difficulty") as string,
      time: fd.get("time") as string,
      servings: Number(fd.get("servings")),
      hasVideo: fd.get("hasVideo") === "on",
      keywords: (fd.get("keywords") as string).split(",").map(k => k.trim()).filter(Boolean),
      ingredients: ingredients,
      steps: steps,
    };

    saveMutation.mutate({ data, file: imageFile, recipe: editingRecipe });
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-xl font-bold">Receptek Kezelése</h2>
        <Button onClick={handleOpenNew}><Plus className="w-4 h-4 mr-2" /> Új Recept</Button>
      </div>

      <Dialog open={open} onOpenChange={(value) => { if (!saveMutation.isPending) setOpen(value); }}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editingRecipe ? "Recept Szerkesztése" : "Új Recept"}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSave} className="space-y-6">
            <div className="grid md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="recipe-title">Cím *</Label>
                <Input id="recipe-title" name="title" value={title} required onChange={(e) => {
                  setTitle(e.target.value);
                  if (!editingRecipe && !slugManuallyEdited) setSlug(slugify(e.target.value));
                }} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="recipe-slug">Slug *</Label>
                <Input id="recipe-slug" name="slug" value={slug} required
                  aria-describedby="recipe-slug-help"
                  onChange={(e) => {
                    setSlug(e.target.value);
                    setSlugManuallyEdited(true);
                  }} />
                <p id="recipe-slug-help" className="text-sm text-muted-foreground">
                  Új receptnél a címből automatikusan készül. Kézzel átírható; utána a cím módosítása nem írja felül. Meglévő receptnél megmarad.
                </p>
              </div>
              
              <div className="space-y-2">
                <Label>Kategória *</Label>
                <Select name="category" defaultValue={editingRecipe?.category} required>
                  <SelectTrigger><SelectValue placeholder="Válassz..." /></SelectTrigger>
                  <SelectContent>
                    {RECIPE_CATEGORIES.map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              
              <div className="grid grid-cols-3 gap-2">
                <div className="space-y-2">
                  <Label>Nehézség *</Label>
                  <Select name="difficulty" defaultValue={editingRecipe?.difficulty} required>
                    <SelectTrigger><SelectValue placeholder="..." /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Könnyű">Könnyű</SelectItem>
                      <SelectItem value="Közepes">Közepes</SelectItem>
                      <SelectItem value="Haladó">Haladó</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Idő (pl. 30 perc) *</Label>
                  <Input name="time" defaultValue={editingRecipe?.time} required />
                </div>
                <div className="space-y-2">
                  <Label>Adag (szám) *</Label>
                  <Input type="number" name="servings" defaultValue={editingRecipe?.servings} required />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="recipe-image">Receptkép *</Label>
                <Input id="recipe-image" type="file" accept="image/jpeg,image/png,image/webp,image/gif"
                  required={!editingRecipe?.image && !imageFile} disabled={saveMutation.isPending}
                  onChange={(e) => {
                    const file = e.target.files?.[0] ?? null;
                    if (file && (!["image/jpeg", "image/png", "image/webp", "image/gif"].includes(file.type) || file.size > 10 * 1024 * 1024)) {
                      toast({ title: "Nem megfelelő kép", description: "JPG, PNG, WebP vagy GIF kép választható, legfeljebb 10 MB méretben.", variant: "destructive" });
                      e.target.value = "";
                      setImageFile(null);
                      return;
                    }
                    setImageFile(file);
                  }} />
                <p className="text-sm text-muted-foreground">JPG, PNG, WebP vagy GIF, legfeljebb 10 MB. A feltöltés mentéskor történik; új kép nélkül a meglévő megmarad.</p>
                {imagePreview && <img src={imagePreview} alt="Receptkép előnézete" className="h-32 w-full object-contain rounded-md" />}
              </div>
              <div className="space-y-2">
                <Label>Kulcsszavak (vesszővel elválasztva)</Label>
                <Input name="keywords" defaultValue={editingRecipe?.keywords?.join(", ")} />
              </div>

              <div className="space-y-2 col-span-2">
                <Label>Rövid leírás *</Label>
                <Textarea name="description" defaultValue={editingRecipe?.description} required rows={2} />
              </div>
              <div className="space-y-2 col-span-2">
                <Label>Meta leírás (SEO)</Label>
                <Textarea name="metaDescription" defaultValue={editingRecipe?.metaDescription} rows={2} />
              </div>

              <div className="col-span-2 flex items-center space-x-2">
                <Checkbox id="hasVideo" name="hasVideo" defaultChecked={editingRecipe?.hasVideo} />
                <Label htmlFor="hasVideo">Van videó a recepthez?</Label>
              </div>
            </div>

            <div className="grid md:grid-cols-2 gap-6 pt-4 border-t">
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <Label className="text-base font-semibold">Hozzávalók</Label>
                  <Button type="button" variant="outline" size="sm" onClick={() => setIngredients([...ingredients, ""])}>
                    <Plus className="w-4 h-4" />
                  </Button>
                </div>
                {ingredients.map((ing, idx) => (
                  <div key={idx} className="flex gap-2">
                    <Input value={ing} onChange={(e) => {
                      const newIng = [...ingredients];
                      newIng[idx] = e.target.value;
                      setIngredients(newIng);
                    }} />
                    <Button type="button" variant="ghost" size="icon" onClick={() => setIngredients(ingredients.filter((_, i) => i !== idx))}>
                      <X className="w-4 h-4 text-destructive" />
                    </Button>
                  </div>
                ))}
              </div>

              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <Label className="text-base font-semibold">Lépések</Label>
                  <Button type="button" variant="outline" size="sm" onClick={() => setSteps([...steps, ""])}>
                    <Plus className="w-4 h-4" />
                  </Button>
                </div>
                {steps.map((step, idx) => (
                  <div key={idx} className="flex gap-2">
                    <span className="font-bold pt-2">{idx + 1}.</span>
                    <Textarea value={step} onChange={(e) => {
                      const newSteps = [...steps];
                      newSteps[idx] = e.target.value;
                      setSteps(newSteps);
                    }} rows={2} />
                    <Button type="button" variant="ghost" size="icon" onClick={() => setSteps(steps.filter((_, i) => i !== idx))}>
                      <X className="w-4 h-4 text-destructive" />
                    </Button>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex justify-end gap-2 mt-6">
              <Button type="button" variant="outline" disabled={saveMutation.isPending} onClick={() => setOpen(false)}>Mégsem</Button>
              <Button type="submit" disabled={saveMutation.isPending}>
                {saveMutation.isPending ? "Mentés és képfeltöltés..." : "Mentés"}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {isLoading ? (
         <div className="flex justify-center p-8"><div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full" /></div>
      ) : (
        <div className="border rounded-md">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Cím</TableHead>
                <TableHead>Kategória</TableHead>
                <TableHead>Nehézség</TableHead>
                <TableHead>Idő</TableHead>
                <TableHead className="text-right">Műveletek</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {recipes?.map((r) => (
                <TableRow key={r.id}>
                  <TableCell className="font-medium">{r.title}</TableCell>
                  <TableCell>{r.category}</TableCell>
                  <TableCell>{r.difficulty}</TableCell>
                  <TableCell>{r.time}</TableCell>
                  <TableCell className="text-right">
                    <Button variant="ghost" size="icon" onClick={() => handleOpenEdit(r)}>
                      <Edit className="w-4 h-4" />
                    </Button>
                    <Button variant="ghost" size="icon" className="text-destructive" onClick={() => {
                      if (confirm("Biztosan törlöd?")) deleteMutation.mutate(r.id);
                    }}>
                      <Trash className="w-4 h-4" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
              {recipes?.length === 0 && (
                <TableRow>
                  <TableCell colSpan={5} className="text-center py-8 text-muted-foreground">Nincs még recept rögzítve.</TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
      )}
    </div>
  );
}