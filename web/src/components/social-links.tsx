import { profiles } from "@/lib/site";

type SocialLinksProps = {
  githubLabel: string;
  linkedinLabel: string;
  className?: string;
};

export function SocialLinks({ githubLabel, linkedinLabel, className = "" }: SocialLinksProps) {
  const items = [
    { href: profiles.github, label: githubLabel },
    { href: profiles.linkedin, label: linkedinLabel },
  ];
  return (
    <div className={`flex flex-wrap gap-3 ${className}`}>
      {items.map((item) => (
        <a key={item.href} className="btn btn-secondary" href={item.href} target="_blank" rel="noopener noreferrer">
          {item.label}
        </a>
      ))}
    </div>
  );
}
