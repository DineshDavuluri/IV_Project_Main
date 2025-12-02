import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Construction, Sparkles } from "lucide-react"

interface ComingSoonModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  description: string;
}

export const ComingSoonModal = ({ isOpen, onClose, title, description }: ComingSoonModalProps) => {
  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md border-primary/20 bg-gradient-card">
        <DialogHeader className="text-center space-y-4">
          <div className="mx-auto h-12 w-12 rounded-full bg-gradient-primary flex items-center justify-center shadow-glow">
            <Construction className="h-6 w-6 text-primary-foreground" />
          </div>
          <DialogTitle className="text-xl bg-gradient-hero bg-clip-text text-transparent">
            {title}
          </DialogTitle>
          <DialogDescription className="text-center text-muted-foreground">
            {description}
          </DialogDescription>
        </DialogHeader>
        
        <div className="flex flex-col gap-4 mt-6">
          <div className="p-4 rounded-lg bg-muted/50 border border-primary/10">
            <div className="flex items-center gap-2 mb-2">
              <Sparkles className="h-4 w-4 text-primary" />
              <span className="text-sm font-medium">Coming Soon!</span>
            </div>
            <p className="text-sm text-muted-foreground">
              We're working hard to bring you this feature. Stay tuned for updates!
            </p>
          </div>
          
          <Button 
            className="bg-gradient-primary hover:shadow-glow" 
            onClick={onClose}
          >
            Got it, thanks!
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}