import paLogo from "@/assets/PA.png";
import boltimLogo from "@/assets/BOLTIM.png";
import { ArrowLeftRight } from "lucide-react";

export function LogoSection() {
  return (
    <div className="flex justify-between items-center">
      {/* PA Tutuyan Logo */}
      <div className="text-center">
        <div className="w-32 h-32 flex items-center justify-center mx-auto mb-2">
          <img 
            src={paLogo} 
            alt="PA Tutuyan Logo" 
            className="w-full h-full object-contain"
          />
        </div>
        <p className="text-sm text-muted-foreground">PA Tutuyan</p>
      </div>
      
      {/* Exchange Icon */}
      <div className="flex flex-col items-center justify-center px-4">
        <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center mb-2">
          <ArrowLeftRight className="w-6 h-6 text-primary" />
        </div>
        <p className="text-xs text-muted-foreground text-center">Pertukaran<br />Dokumen</p>
      </div>
      
      {/* Pemda Boltim Logo */}
      <div className="text-center">
        <div className="w-32 h-32 flex items-center justify-center mx-auto mb-2">
          <img 
            src={boltimLogo} 
            alt="Pemda Boltim Logo" 
            className="w-full h-full object-contain"
          />
        </div>
        <p className="text-sm text-muted-foreground">Pemda Boltim</p>
      </div>
    </div>
  );
}
