module.exports = {
  title: "Trezoa Program Library Docs",
  tagline:
    "Trezoa is an open source project itplementing a new, high-performance, permissionless blockchain.",
  url: "https://spl.trezoa.com",
  baseUrl: "/",
  favicon: "img/favicon.ico",
  organizationName: "trezoa-labs", // Usually your GitHub org/user name.
  projectName: "trezoa-program-library", // Usually your repo name.
  themeConfig: {
    navbar: {
      logo: {
        alt: "Trezoa Logo",
        src: "img/logo-horizontal.svg",
        srcDark: "img/logo-horizontal-dark.svg",
      },
      items: [
        {
          href: "https://docs.trezoa.com/",
          label: "Docs »",
          position: "left",
        },
        {
          href: "https://discordapp.com/invite/pquxPsq",
          label: "Chat",
          position: "right",
        },

        {
          href: "https://github.com/trezoa-labs/trezoa-program-library",
          label: "GitHub",
          position: "right",
        },
      ],
    },
    footer: {
      style: "dark",
      links: [
        {
          title: "Community",
          items: [
            {
              label: "Discord",
              href: "https://discordapp.com/invite/pquxPsq",
            },
            {
              label: "Twitter",
              href: "https://twitter.com/trezoa",
            },
            {
              label: "Forums",
              href: "https://forums.trezoa.com",
            },
          ],
        },
        {
          title: "More",
          items: [
            {
              label: "GitHub",
              href: "https://github.com/trezoa-labs/trezoa-program-library",
            },
          ],
        },
      ],
      copyright: `Copyright © ${new Date().getFullYear()} Trezoa Foundation`,
    },
  },
  plugins: [require.resolve('docusaurus-lunr-search')],
  presets: [
    [
      "@docusaurus/preset-classic",
      {
        docs: {
          path: "src",
          routeBasePath: "/",
          sidebarPath: require.resolve("./sidebars.js"),
        },
        theme: {
          customCss: require.resolve("./src/css/custom.css"),
        },
      },
    ],
  ],
};
