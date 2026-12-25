/** The owner's workflow stages and existing portfolio stack. */
export const workflow=[
  {
    "id": "research",
    "title": "Research",
    "copy": "Understand the problem, investigate the evidence and organize what we learn.",
    "tools": [
      {
        "slug": "claude",
        "label": "Claude",
        "hasLogo": true
      },
      {
        "slug": "chatgpt",
        "label": "ChatGPT",
        "hasLogo": true
      },
      {
        "slug": "google",
        "label": "Google",
        "hasLogo": true
      }
    ]
  },
  {
    "id": "design",
    "title": "Design",
    "copy": "Turn insights into visual concepts, interfaces, prototypes and reusable systems.",
    "tools": [
      {
        "slug": "figma",
        "label": "Figma",
        "hasLogo": true
      },
      {
        "slug": "illustrator",
        "label": "Illustrator",
        "hasLogo": true
      },
      {
        "slug": "photoshop",
        "label": "Photoshop",
        "hasLogo": true
      }
    ]
  },
  {
    "id": "development",
    "title": "Development",
    "copy": "Build interfaces, connect the system and test the experience across platforms.",
    "tools": [
      {
        "slug": "html5",
        "label": "HTML",
        "hasLogo": true
      },
      {
        "slug": "css3",
        "label": "CSS",
        "hasLogo": true
      },
      {
        "slug": "javascript",
        "label": "JavaScript",
        "hasLogo": true
      },
      {
        "slug": "react",
        "label": "React",
        "hasLogo": true
      },
      {
        "slug": "tailwindcss",
        "label": "Tailwind CSS",
        "hasLogo": true
      },
      {
        "slug": "nodejs",
        "label": "Node.js",
        "hasLogo": true
      },
      {
        "slug": "express",
        "label": "Express",
        "hasLogo": true
      },
      {
        "slug": "androidstudio",
        "label": "Android Studio",
        "hasLogo": true
      },
      {
        "slug": "wordpress",
        "label": "WordPress",
        "hasLogo": true
      },
      {
        "slug": "git",
        "label": "Git",
        "hasLogo": true
      },
      {
        "slug": "github",
        "label": "GitHub",
        "hasLogo": true
      }
    ]
  }
] as const;
