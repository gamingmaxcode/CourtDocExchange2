import paLogo from "@/assets/PA.png";
import boltimLogo from "@/assets/BOLTIM.png";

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
