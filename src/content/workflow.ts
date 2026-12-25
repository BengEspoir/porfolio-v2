/** Documented portfolio workflow, not a claim of equal proficiency in every tool.
 * Research sources and tools with missing verified marks use named word tiles.
 */
export type WorkflowTool={slug:string;label:string;icon:string|null;note:string};
export type WorkflowStage={id:"research"|"design"|"development";title:string;copy:string;tools:readonly WorkflowTool[]};
export const workflow:readonly WorkflowStage[]=[
  {
    "id": "research",
    "title": "Research",
    "copy": "Understand the people, compare patterns and challenge assumptions.",
    "tools": [
      {
        "slug": "claude",
        "label": "Claude",
        "icon": "claude",
        "note": ""
      },
      {
        "slug": "chatgpt",
        "label": "ChatGPT",
        "icon": "chatgpt",
        "note": ""
      },
      {
        "slug": "gemini",
        "label": "Gemini",
        "icon": "gemini",
        "note": ""
      },
      {
        "slug": "google",
        "label": "Google",
        "icon": "google",
        "note": ""
      },
      {
        "slug": "mobbin",
        "label": "Mobbin",
        "icon": null,
        "note": "Design references"
      },
      {
        "slug": "uxtools",
        "label": "UX Tools",
        "icon": null,
        "note": "Learning and exercises"
      }
    ]
  },
  {
    "id": "design",
    "title": "Design",
    "copy": "Turn what I learn into interfaces, visual assets and reusable systems.",
    "tools": [
      {
        "slug": "figma",
        "label": "Figma",
        "icon": "figma",
        "note": "Using and developing proficiency"
      },
      {
        "slug": "illustrator",
        "label": "Illustrator",
        "icon": "illustrator",
        "note": ""
      },
      {
        "slug": "photoshop",
        "label": "Photoshop",
        "icon": "photoshop",
        "note": ""
      },
      {
        "slug": "hugeicons",
        "label": "Hugeicons",
        "icon": null,
        "note": "Interface icon library"
      }
    ]
  },
  {
    "id": "development",
    "title": "Development",
    "copy": "Build, integrate, test and deploy the experience.",
    "tools": [
      {
        "slug": "html5",
        "label": "HTML",
        "icon": "html5",
        "note": ""
      },
      {
        "slug": "css3",
        "label": "CSS",
        "icon": "css3",
        "note": ""
      },
      {
        "slug": "javascript",
        "label": "JavaScript",
        "icon": "javascript",
        "note": ""
      },
      {
        "slug": "typescript",
        "label": "TypeScript",
        "icon": "typescript",
        "note": ""
      },
      {
        "slug": "react",
        "label": "React",
        "icon": "react",
        "note": ""
      },
      {
        "slug": "tailwindcss",
        "label": "Tailwind CSS",
        "icon": "tailwindcss",
        "note": ""
      },
      {
        "slug": "nextjs",
        "label": "Next.js",
        "icon": "nextjs",
        "note": "AI-assisted development"
      },
      {
        "slug": "vuejs",
        "label": "Vue.js",
        "icon": "vuejs",
        "note": "AI-assisted development"
      },
      {
        "slug": "php",
        "label": "PHP",
        "icon": "php",
        "note": ""
      },
      {
        "slug": "c",
        "label": "C",
        "icon": "c",
        "note": ""
      },
      {
        "slug": "cplusplus",
        "label": "C++",
        "icon": "cplusplus",
        "note": ""
      },
      {
        "slug": "python",
        "label": "Python",
        "icon": "python",
        "note": "AI-assisted development"
      },
      {
        "slug": "nodejs",
        "label": "Node.js",
        "icon": "nodejs",
        "note": "AI-assisted development"
      },
      {
        "slug": "express",
        "label": "Express",
        "icon": "express",
        "note": "AI-assisted development"
      },
      {
        "slug": "postgresql",
        "label": "PostgreSQL / SQL",
        "icon": "postgresql",
        "note": ""
      },
      {
        "slug": "supabase",
        "label": "Supabase",
        "icon": "supabase",
        "note": ""
      },
      {
        "slug": "androidstudio",
        "label": "Android Studio",
        "icon": "androidstudio",
        "note": ""
      },
      {
        "slug": "wordpress",
        "label": "WordPress",
        "icon": "wordpress",
        "note": ""
      },
      {
        "slug": "git",
        "label": "Git",
        "icon": "git",
        "note": ""
      },
      {
        "slug": "github",
        "label": "GitHub",
        "icon": "github",
        "note": ""
      },
      {
        "slug": "codex",
        "label": "Codex",
        "icon": "chatgpt",
        "note": "AI coding and debugging agent"
      },
      {
        "slug": "chrome",
        "label": "Chrome",
        "icon": "chrome",
        "note": "Browser testing and debugging"
      },
      {
        "slug": "postman",
        "label": "Postman",
        "icon": "postman",
        "note": ""
      },
      {
        "slug": "zap",
        "label": "OWASP ZAP",
        "icon": null,
        "note": "Security testing"
      },
      {
        "slug": "cloudinary",
        "label": "Cloudinary",
        "icon": "cloudinary",
        "note": ""
      },
      {
        "slug": "openrouter",
        "label": "OpenRouter",
        "icon": "openrouter",
        "note": ""
      },
      {
        "slug": "fapshi",
        "label": "Fapshi",
        "icon": null,
        "note": "Payment sandbox testing"
      },
      {
        "slug": "resend",
        "label": "Resend",
        "icon": "resend",
        "note": "Portfolio email delivery"
      },
      {
        "slug": "vercel",
        "label": "Vercel",
        "icon": "vercel",
        "note": ""
      }
    ]
  }
];
