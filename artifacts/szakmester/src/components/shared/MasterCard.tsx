import { MapPin, Briefcase, Star, Eye } from "lucide-react";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import type { Master } from "@workspace/api-client-react";

import { Link } from "wouter";

export function MasterCard({ master }: { master: Master }) {
  return (
    <Card className="flex flex-col overflow-hidden hover:shadow-lg transition-shadow border-border hover:border-primary/50 group">
      <div className="h-48 bg-muted relative overflow-hidden">
        {master.image ? (
          <img 
            src={master.image} 
            alt={master.name} 
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-secondary text-muted-foreground">
            <Briefcase className="w-12 h-12 opacity-20" />
          </div>
        )}
        <div className="absolute top-3 right-3 flex items-center gap-1 bg-white/90 backdrop-blur-sm px-2 py-1 rounded-full shadow-sm text-sm font-bold text-amber-500">
          <Star className="w-4 h-4 fill-current" />
          <span>4.9</span>
        </div>
      </div>
      <CardContent className="p-5 flex-1 flex flex-col">
        <h3 className="text-lg font-bold text-foreground line-clamp-1">{master.name}</h3>
        <Badge variant="secondary" className="w-fit mt-2 bg-blue-50 text-primary border-blue-100">
          {master.category}
        </Badge>
        <div className="mt-4 flex items-center gap-2 text-sm text-muted-foreground">
          <MapPin className="w-4 h-4 shrink-0" />
          <span className="line-clamp-1">{master.city}, {master.county} megye</span>
        </div>
      </CardContent>
      <Link href={`/szakmesterek/${master.id}`}>
        <CardFooter className="p-5 pt-0 flex items-center justify-between text-xs text-muted-foreground border-t border-border/50 bg-secondary/30 mt-auto hover:bg-secondary/50 cursor-pointer transition-colors">
          <div className="flex items-center gap-1 pt-3">
            <Eye className="w-3.5 h-3.5" />
            <span>{master.views.toLocaleString('hu-HU')} megtekintés</span>
          </div>
          <div className="pt-3 font-medium text-primary">Profil megtekintése &rarr;</div>
        </CardFooter>
      </Link>
    </Card>
  );
}
