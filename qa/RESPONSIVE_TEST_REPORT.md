# Responsive and browser report

Home passed at 320, 360, 375, 390, 414, 480, 768, 1024, 1280, 1440, and 1920 CSS px. Eleven public routes passed overflow checks at 320, 768, and 1440 px, for 33 route-width combinations. The original baseline overflowed by 2 px at 320 px on populated Home and Explore. [Final overflow file](evidence/overflow.json)

| Viewport | Home | Virasat | Postcard Studio |
| --- | --- | --- | --- |
| 320 px | [Screenshot](evidence/home-320.png) | [Screenshot](evidence/virasat-320.png) | [Screenshot](evidence/studio-320.png) |
| 768 px | [Screenshot](evidence/home-768.png) | [Screenshot](evidence/virasat-768.png) | [Screenshot](evidence/studio-768.png) |
| 1440 px | [Screenshot](evidence/home-1440.png) | [Screenshot](evidence/virasat-1440.png) | [Screenshot](evidence/studio-1440.png) |

Visual inspection at 320 px confirmed that the Ankahe and Virasat artwork blends into the burgundy navbar and both marks remain distinct. The source scan found no extended pictographic characters in application TypeScript and TSX. User-supplied poetry and comments can contain Unicode characters. [320 px Virasat evidence](evidence/virasat-320.png)

Chrome used the installed desktop application. Pixel 7 uses viewport, touch and browser emulation. Installed Edge, Playwright Firefox and Playwright WebKit on Windows all passed the Virasat, Urdu and PNG export smoke test. Native Safari, Android, iPhone, landscape and on-screen keyboards remain unverified. [Final engine results](evidence/audit-final.json)
