import paLogo from "@/assets/PA.png";
import boltimLogo from "@/assets/BOLTIM.png";
import { ArrowLeftRight } from "lucide-react";

export function LogoSection() {
  return (
    <div className="flex justify-center items-center gap-4 sm:gap-6">
      {/* PA Tutuyan Logo */}
      <div className="text-center">
        <div className="w-16 h-16 sm:w-20 sm:h-20 flex items-center justify-center mx-auto mb-2">
          <img 
            src={paLogo} 
            alt="PA Tutuyan Logo" 
            className="w-full h-full object-contain"
          />
        </div>
        <p className="text-xs sm:text-sm text-muted-foreground">PA Tutuyan</p>
      </div>
      {/* Exchange Icon */}
      <div className="flex flex-col items-center justify-center px-2">
        <div className="w-12 h-12 sm:w-16 sm:h-16 bg-primary/10 rounded-full flex items-center justify-center">
          <ArrowLeftRight className="w-6 h-6 sm:w-8 sm:h-8 text-primary" />
        </div>
      </div>
      {/* Pemda Boltim Logo */}
      <div className="text-center">
        <div className="w-16 h-16 sm:w-20 sm:h-20 flex items-center justify-center mx-auto mb-2">
          <img 
            src={boltimLogo} 
            alt="Pemda Boltim Logo" 
            className="w-full h-full object-contain"
          />
        </div>
        <p className="text-xs sm:text-sm text-muted-foreground">Pemda Boltim</p>
      </div>
    </div>
  );
}
