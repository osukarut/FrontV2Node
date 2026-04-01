import { Button } from '@/components/ui/button';
import { MessageSquareText, Facebook, Instagram } from 'lucide-react';
import Link from 'next/link';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';

export function SocialButtons() {
  return (
    <TooltipProvider>
      <div className="fixed bottom-4 right-4 z-50 flex flex-col gap-3">
        <Tooltip>
          <TooltipTrigger asChild>
            <Button asChild size="icon" className="rounded-full h-12 w-12 bg-[#25D366] hover:bg-[#128C7E] shadow-lg">
              <Link href="https://wa.me/1234567890" target="_blank" aria-label="WhatsApp">
                <MessageSquareText className="h-6 w-6" />
              </Link>
            </Button>
          </TooltipTrigger>
          <TooltipContent side="left">
            <p>WhatsApp</p>
          </TooltipContent>
        </Tooltip>
        
        <Tooltip>
          <TooltipTrigger asChild>
            <Button asChild size="icon" className="rounded-full h-12 w-12 bg-[#1877F2] hover:bg-[#1056a1] shadow-lg">
              <Link href="https://facebook.com" target="_blank" aria-label="Facebook">
                <Facebook className="h-6 w-6" />
              </Link>
            </Button>
          </TooltipTrigger>
          <TooltipContent side="left">
            <p>Facebook</p>
          </TooltipContent>
        </Tooltip>

        <Tooltip>
          <TooltipTrigger asChild>
            <Button asChild size="icon" className="rounded-full h-12 w-12 bg-gradient-to-tr from-yellow-400 via-red-500 to-purple-500 hover:opacity-90 shadow-lg">
              <Link href="https://instagram.com" target="_blank" aria-label="Instagram">
                <Instagram className="h-6 w-6" />
              </Link>
            </Button>
          </TooltipTrigger>
          <TooltipContent side="left">
            <p>Instagram</p>
          </TooltipContent>
        </Tooltip>
      </div>
    </TooltipProvider>
  );
}
