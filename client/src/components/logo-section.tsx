import { Scale, Landmark } from "lucide-react";

export function LogoSection() {
  return (
    <div className="flex justify-between items-center">
      {/* PA Tutuyan Logo */}
      <div className="text-center">
        <div className="w-16 h-16 bg-primary/20 rounded-full flex items-center justify-center mx-auto mb-2">
          <Scale className="text-primary text-2xl" />
        </div>
        <p className="text-xs text-muted-foreground">PA Tutuyan</p>
      </div>
      
      {/* Pemda Boltim Logo */}
      <div className="text-center">
        <div className="w-16 h-16 bg-secondary/20 rounded-full flex items-center justify-center mx-auto mb-2">
          <Landmark className="text-secondary text-2xl" />
        </div>
        <p className="text-xs text-muted-foreground">Pemda Boltim</p>
      </div>
    </div>
  );
}
