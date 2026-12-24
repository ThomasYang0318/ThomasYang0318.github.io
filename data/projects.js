// Edit this file to add projects, change copy, or add carousel images.
// Image paths are relative to the website root. The renderer adjusts them for
// pages inside /projects automatically.

export const projectTracks = [
  {
    id: 'software',
    index: '01',
    name: 'Software Engineering',
    featured: {
      id: 'mijing',
      title: 'Mijing — A Map of Travel Stories',
      href: 'projects/project.html?id=mijing&v=20260827-8',
      meta: 'UI/UX Design · Product Planning · Travel Discovery',
      description: 'Mark the places you have been and how they felt, and read the stories friends and other travelers left there.',
      tags: ['UI/UX Design', 'Product Planning', 'Flutter', 'Maps'],
      linkLabel: 'Read project',
      mediaClass: 'presentation-media',
      details: [
        'Mijing is a product concept for a travel map. You post at a place you have visited and write down how it felt and what happened. Other people find those posts on the map, or read them one by one as swipe cards.',
        'I did the UI/UX design and product planning. I split the map into personal, friend, and community modes and designed the flows for posting, profiles, and recommendations.'
      ],
      links: [
        { label: 'View presentation ↗', url: 'https://canva.link/z82jjk7alag1ze0' }
      ],
      videos: [
        {
          title: 'Mijing introduction',
          youtubeId: 'zAio6N_cqA4',
          autoplay: true,
          muted: true
        }
      ],
      images: [
        {
          src: 'assets/images/projects/software/mijing/story/discovery-paths.jpg',
          alt: 'Mijing product overview showing its map-based and swipe-card discovery experiences'
        },
        {
          src: 'assets/images/projects/software/mijing/story/audience-model.jpg',
          alt: 'Mijing personal, friend, and community map modes'
        },
        {
          src: 'assets/images/projects/software/mijing/story/swipe-card-flow.jpg',
          alt: 'Mijing swipe-card interface for discovering place-based stories'
        }
      ],
      caseStudy: {
        title: 'How Mijing works',
        chapters: [
          {
            id: 'concept',
            index: '01',
            label: 'Product concept',
            title: 'Two ways to browse, three maps',
            description: 'Search the map or swipe through cards. Posts are split into your own, your friends’, and the community’s.',
            images: [
              { src: 'assets/images/projects/software/mijing/story/concept-record-mood.jpg', alt: 'Mijing core concept beside the map interface', eyebrow: 'Core promise', title: 'Record Mood. Find a Story in the Place.', description: 'Every post belongs to a place.', wide: true },
              { src: 'assets/images/projects/software/mijing/story/discovery-paths.jpg', alt: 'Mijing map-based and swipe-card discovery paths', eyebrow: 'Discovery model', title: 'Map and cards', description: 'Use the map if you know the area. Swipe cards if you have no plan yet.' },
              {
                src: 'assets/images/projects/software/mijing/story/audience-model.jpg',
                alt: 'Mijing personal friend and community audience model',
                eyebrow: 'Interactive social model',
                title: 'Three modes',
                description: 'The mode decides whose posts show on the map.',
                interactionHint: 'Select one of the three rows in the image to jump to its feature walkthrough.',
                wide: true,
                hotspots: [
                  { label: 'Person', target: 'mijing-story-personal', x: 38.5, y: 28.5, width: 45, height: 14.5, description: 'Open the personal layer walkthrough' },
                  { label: 'Friend', target: 'mijing-story-friend', x: 38.5, y: 47.5, width: 45, height: 14.5, description: 'Open the friend layer walkthrough' },
                  { label: 'Community', target: 'mijing-story-community', x: 38.5, y: 66.5, width: 45, height: 14.5, description: 'Open the community layer walkthrough' }
                ]
              }
            ]
          },
          {
            id: 'personal',
            index: '02',
            label: 'Personal layer',
            title: 'Personal mode: places you have been',
            description: 'See the places you have visited and post straight from the map.',
            images: [
              { src: 'assets/images/projects/software/mijing/story/personal-entry.jpg', alt: 'Mijing entry into the personal map layer', eyebrow: 'Layer switcher', title: 'Enter the personal view', description: 'Switch between the three modes from the bottom menu.' },
              { src: 'assets/images/projects/software/mijing/story/personal-mode.jpg', alt: 'Mijing personal map mode highlighted', eyebrow: 'Personal map', title: 'Personal map view', description: 'Places you have visited are marked on the map.' },
              { src: 'assets/images/projects/software/mijing/story/personal-map-anatomy.jpg', alt: 'Annotated Mijing personal map interface', eyebrow: 'Interface anatomy', title: 'Three entry points', description: 'Post, Profile, and Visited Place.', wide: true },
              { src: 'assets/images/projects/software/mijing/story/personal-post-entry.jpg', alt: 'Mijing post action highlighted on the personal map', eyebrow: 'Post entry', title: 'Post from the map', description: 'Pick the place first, then write.' },
              { src: 'assets/images/projects/software/mijing/story/post-creation-flow.jpg', alt: 'Mijing multi-step post creation flow', eyebrow: 'Post flow', title: 'Posting steps', description: 'Choose a place, add the content, and finish the settings.' },
              { src: 'assets/images/projects/software/mijing/story/personal-profile-entry.jpg', alt: 'Mijing profile action highlighted on the personal map', eyebrow: 'Profile entry', title: 'Open your profile', description: 'Your recorded places and stories are here.' },
              { src: 'assets/images/projects/software/mijing/story/profile-flow.jpg', alt: 'Mijing profile and personal history screens', eyebrow: 'Profile flow', title: 'Your past posts', description: 'Earlier posts are kept together on the profile.' }
            ]
          },
          {
            id: 'friend',
            index: '03',
            label: 'Friend layer',
            title: 'Friend mode: where friends have been',
            description: 'Friends’ avatars appear on the map, so you know who has been to a place before you open it.',
            images: [
              { src: 'assets/images/projects/software/mijing/story/friend-entry.jpg', alt: 'Mijing entry into the friend map layer', eyebrow: 'Layer switcher', title: 'Move into the friend layer', description: 'Your own records and friends’ activity are shown separately.' },
              { src: 'assets/images/projects/software/mijing/story/friend-avatars.jpg', alt: 'Friend avatars displayed on the Mijing map', eyebrow: 'Map signal', title: 'Friend avatars', description: 'Avatars mark the places where friends have been active.' },
              { src: 'assets/images/projects/software/mijing/story/friend-mode.jpg', alt: 'Mijing friend mode highlighted on the map', eyebrow: 'Friend map', title: 'Friends on the map', description: 'See which direction a friend’s place is in and how far away.' },
              { src: 'assets/images/projects/software/mijing/story/place-detail-flow.jpg', alt: 'Mijing transition from recommendation to place details', eyebrow: 'Place details', title: 'Open a place', description: 'Tap a place for its details and related stories.' }
            ]
          },
          {
            id: 'community',
            index: '04',
            label: 'Community layer',
            title: 'Community mode: nearby posts and random picks',
            description: 'Read posts from nearby, or get other places recommended at random.',
            images: [
              { src: 'assets/images/projects/software/mijing/story/community-entry.jpg', alt: 'Mijing entry into the community map layer', eyebrow: 'Layer switcher', title: 'Open the community view', description: 'Publicly shared posts are collected here.' },
              { src: 'assets/images/projects/software/mijing/story/community-discovery.jpg', alt: 'Annotated Mijing community recommendation interface', eyebrow: 'Recommendation model', title: 'Nearby posts and random picks', description: 'Read posts about one place, or look at a random pick.', wide: true },
              { src: 'assets/images/projects/software/mijing/story/community-mode.jpg', alt: 'Mijing community mode with random recommendation highlighted', eyebrow: 'Community map', title: 'Beyond your friends', description: 'See places shared by people who are not your friends.' },
              { src: 'assets/images/projects/software/mijing/story/community-posts.jpg', alt: 'Mijing nearby community post list', eyebrow: 'Community posts', title: 'Nearby post list', description: 'Posts from the same place are listed together for comparison.' }
            ]
          },
          {
            id: 'swipe',
            index: '05',
            label: 'Swipe discovery',
            title: 'Swipe cards',
            description: 'Read the story on the card first and open it if you are interested.',
            images: [
              { src: 'assets/images/projects/software/mijing/story/swipe-card-flow.jpg', alt: 'Mijing swipe-card interaction with dislike and like states', eyebrow: 'Card interaction', title: 'Swipe left or right', description: 'Left skips the story. Right marks it as liked.', wide: true }
            ]
          }
        ]
      }
    },
    otherLabel: 'Other software projects',
    otherProjects: [
      {
        id: 'nebula',
        title: 'Nebula Market',
        type: 'Blockchain product',
        description: 'A marketplace for software licenses. Each license is an NFT that can be verified and resold.',
        href: 'projects/nebula.html',
        linkLabel: 'Read project →',
        tags: ['Flutter', 'Dart', 'web3dart', 'Hardhat', 'NFT'],
        links: [
          { label: 'View presentation ↗', url: 'https://www.canva.com/design/DAGmQcP8vx0/yKB8-b4BMJb_f-6iVBpoAA/view' }
        ],
        videos: [
          { title: 'Nebula Market application demo', youtubeId: 'H5aj_MFhBm4' },
          { title: 'License purchase test', youtubeId: 'uJcP2b_NbDU' }
        ],
        image: {
          src: 'assets/images/projects/software/nebula/app-registration.png',
          alt: 'Nebula Market app registration and version pricing forms',
          className: 'media-contain'
        },
        images: [
          { src: 'assets/images/projects/software/nebula/app-registration.png', alt: 'Nebula Market forms for registering an app and publishing a version with a price in Wei' },
          { src: 'assets/images/projects/software/nebula/my-purchases.png', alt: 'My Purchases page showing a license ID, software ID, and purchased version' },
          { src: 'assets/images/projects/software/nebula/navigation.png', alt: 'Nebula Market navigation with Marketplace, Free Market, My Purchases, My Creations, and Add App' },
          { src: 'assets/images/projects/software/nebula/logo.png', alt: 'Nebula Market logo' }
        ]
      },
      {
        id: 'local-ai-chatbot',
        title: 'Local AI Chatbot',
        type: 'Local AI · Client–Server System',
        description: 'Chat from an iPhone with an AI model running on your own computer, without sending messages to a cloud AI service.',
        href: 'projects/project.html?id=local-ai-chatbot&v=20260827-12',
        linkLabel: 'Read project →',
        tags: ['Flutter', 'Dart', 'Python', 'TCP', 'Ollama'],
        details: [
          'The phone runs a chat app written in Flutter, and the computer runs a TCP server written in Python. The server passes each message to Ollama on the computer, waits for the full answer, and sends it back to the phone.',
          'Both devices have to be on the same local network. You ask one question at a time and wait for the whole answer. Message framing, timeouts, automatic reconnection, streamed replies, and chat history are not done yet.'
        ],
        videos: [
          { title: 'Local AI chatbot demo', youtubeId: '4jLwm5LyvbU' }
        ],
        image: {
          src: 'assets/images/projects/software/local-ai-chatbot.png',
          alt: 'Local AI chatbot architecture connecting an iPhone client, TCP server, and Ollama',
          className: 'media-contain'
        }
      },
      {
        id: 'stock-assistant',
        title: 'Stock Assistant',
        type: 'AI application',
        description: 'Ask about stocks in LINE: check a trend, compare companies, or get a 30-day chart.',
        href: 'projects/project.html?id=stock-assistant',
        linkLabel: 'Read project →',
        tags: ['LINE Bot', 'API Integration', 'Market Data', 'AI'],
        details: [
          'Checking prices and reading analysis usually means switching between several platforms, so this bot puts those queries in LINE.',
          'The program first decides whether a message asks for a chart, an analysis, or something else. For the first two, GPT works out which stock it is about. Charts use twstock price data, are drawn with pandas and Matplotlib, and are stored on Cloudinary. GPT writes the analysis and answers everything else.',
          'I want to rebuild it on my own with support for Taiwan and US stocks. I have not started yet.'
        ],
        links: [
          { label: 'View presentation ↗', url: 'https://canva.link/cksdxkj3eizbnmc' },
          { label: 'Watch demo on YouTube ↗', url: 'https://www.youtube.com/shorts/2ZCj3vfZZ0k' }
        ],
        videos: [
          { title: 'Stock Assistant — LINE Bot demo', youtubeId: '2ZCj3vfZZ0k', portrait: true }
        ],
        image: {
          src: 'assets/images/projects/software/stock-assistant/line-comparison-demo.png',
          alt: 'Stock Assistant presentation showing a LINE conversation comparing companies',
          className: 'media-contain'
        },
        images: [
          { src: 'assets/images/projects/software/stock-assistant/line-comparison-demo.png', alt: 'LINE chat demonstration of comparing multiple companies in Stock Assistant' },
          { src: 'assets/images/projects/software/stock-assistant/trend-query-demo.png', alt: 'LINE conversation requesting a 30-day stock trend chart' },
          { src: 'assets/images/projects/software/stock-assistant/query-workflow.png', alt: 'Stock Assistant workflow routing user input to chart generation, stock analysis, or a conversational reply' },
          { src: 'assets/images/projects/software/stock-assistant/chart-output.png', alt: 'Stock Assistant presentation showing a stock-price chart hosted in Cloudinary' }
        ]
      }
    ]
  },
  {
    id: 'embedded',
    index: '02',
    name: 'Embedded Systems & Hardware',
    reverse: true,
    featured: {
      id: 'wearable',
      title: 'Smart Wearable Resistance Training System',
      href: 'projects/wearable.html',
      meta: 'Embedded AI · Wearable · Sensing',
      description: 'Worn on the wrist, it recognizes eight strength exercises, counts reps, tracks tempo, and estimates how hard you are working. The AI runs on the wristband.',
      tags: ['IMU', 'Multiwavelength PPG', 'Causal CNN', 'Luckfox Pico Zero', 'Flutter'],
      linkLabel: 'Read project',
      videos: [
        { title: 'Smart wearable resistance training system demo', youtubeId: 'DJ7WR7n6QPM' }
      ],
      images: [
        {
          src: 'assets/images/projects/embedded/wearable/system-architecture.png',
          alt: 'Wearable sensing architecture connecting optical sensors and an IMU to a Luckfox Pico Zero and smartphone'
        }
      ]
    },
    otherLabel: 'Other hardware projects',
    shortGrid: true,
    otherProjects: [
      {
        id: 'two-dices',
        title: 'Two Dices',
        type: 'Digital logic',
        description: 'A circuit that compares two electronic dice. Seven-segment displays show the values, and three LEDs show greater than, equal to, or less than.',
        href: 'projects/two-dices.html',
        linkLabel: 'Read project →',
        tags: ['Digital Logic', 'CircuitJS1', '555 Timer', 'Seven-segment Display'],
        details: [
          'Two Dices is a three-person digital-logic project that compares two dice values. The circuit represents values on seven-segment displays and uses indicator lights to show whether the first value is greater than, equal to, or less than the second.',
          'The development workflow moved from logic design and CircuitJS1 simulation to a physical breadboard implementation. Simulation was used to check logic behavior and signal outputs before connecting the ICs, arranging the power supply, and testing the inputs and displays.',
          'The project explored two dice-generation approaches: a Johnson counter driven by a 555 timer, and three 555 timers operating at different frequencies. A DIP-switch input was also included as an alternative for setting dice values.',
          'My responsibilities were circuit design, breadboard wiring, and testing and debugging. The project gave me practical experience translating simulated digital logic into a working hardware circuit.'
        ],
        overviewFacts: [
          { label: 'Team & role', value: 'Three-person team. My work covered circuit design, breadboard wiring, and testing and debugging.' },
          { label: 'Simulation', value: 'CircuitJS1 was used to verify the logic design and signal outputs before hardware implementation.' },
          { label: 'Counter-based dice', value: 'A 555 timer supplies clock pulses to a 74HC4017 Johnson counter. A CD4532 priority encoder provides a three-bit representation, with logic gates handling invalid values 0 and 7 to keep the dice output within 1–6.' },
          { label: 'State & display', value: '4013 D-type flip-flops hold the binary state, while a 4511 BCD-to-seven-segment decoder drives the numeric display.' },
          { label: 'Alternative input', value: 'The second dice design explores three 555 timers with different resistor and capacitor values. DIP switches provide an alternative binary input for values 1–6.' },
          { label: 'Comparison', value: 'A 7485 magnitude comparator compares the two dice values. Indicator lights show which value is larger or whether they are equal.' },
          { label: 'Implementation challenges', value: 'The presentation documents difficulty tuning the 555 timer frequencies, along with clock stability, signal noise, power-supply stability, and complex breadboard wiring.' },
          { label: 'Proposed improvements', value: 'Tune timer frequency with a variable resistor, improve clock stability, add switch debouncing and noise reduction, and simplify the wiring layout. These are proposed follow-up improvements.' }
        ],
        links: [
          { label: 'View presentation ↗', url: 'https://www.canva.com/design/DAHJarXtIbw/EyQHEQyKoJ0cc53qU5ZDcA/view' }
        ],
        image: {
          src: 'assets/images/projects/embedded/two-dices/final-comparison-circuit.png',
          alt: 'Two Dices breadboard circuit with two seven-segment displays and comparison indicator lights',
          className: 'media-contain'
        },
        images: [
          { src: 'assets/images/projects/embedded/two-dices/final-comparison-circuit.png', alt: 'Final Two Dices breadboard and indicator lights for greater than, equal to, and less than' },
          { src: 'assets/images/projects/embedded/two-dices/johnson-breadboard.png', alt: 'Johnson-counter dice prototype wired on a breadboard with a seven-segment display' },
          { src: 'assets/images/projects/embedded/two-dices/johnson-circuit-overview.png', alt: 'Annotated Johnson-counter dice circuit showing encoding, valid-value logic, flip-flops, and display stages' },
          { src: 'assets/images/projects/embedded/two-dices/555-circuit-simulation.png', alt: 'CircuitJS1 simulation of the alternative dice circuit using three 555 timers' }
        ]
      }
    ]
  },
  {
    id: 'visual',
    index: '03',
    name: 'Visual Computing',
    featured: {
      id: 'opengl',
      title: 'OpenGL 3D Rendering System',
      href: 'projects/opengl.html',
      meta: 'C++ · OpenGL · Rendering',
      description: 'A 3D renderer written in C++ and OpenGL. It reads OBJ models and supports materials, three light types, and textures.',
      tags: ['C++', 'OpenGL', 'Shader', '3D Rendering'],
      linkLabel: 'Read project',
      videos: [
        { title: 'Stage 1 — OBJ loader and mesh construction', youtubeId: 'ttChRcuhHQU' },
        { title: 'Stage 2 — Shaders and materials', youtubeId: 'pkUp02u5Pzg' },
        { title: 'Stage 3 — Lighting and texturing', youtubeId: '56LOqgYDw74' }
      ],
      images: [
        {
          src: 'assets/images/projects/visual/opengl-rendering.jpg',
          alt: 'OpenGL rendering competition scenes with lighting and texturing'
        },
        {
          src: 'assets/images/projects/visual/opengl-system-overview.jpg',
          alt: 'OpenGL OBJ loader, shader and material system, and lighting comparison'
        },
        {
          src: 'assets/images/projects/visual/opengl-final-love-you-partner.png',
          alt: 'Love You Partner final OpenGL scene with warm fireplace lighting'
        },
        {
          src: 'assets/images/projects/visual/opengl-final-weeping-angel.png',
          alt: 'Weeping Angel final OpenGL scene in a dark stone interior'
        }
      ]
    },
    otherLabel: 'Other visual projects',
    otherProjects: [
      {
        id: 'sign-language-recognition',
        title: 'Sign Language Recognition',
        type: 'Computer vision',
        description: 'Looks at a photo of one hand sign and tells which ASL letter or digit it is. Trained in MATLAB, 94% validation accuracy.',
        href: 'projects/sign-language.html',
        linkLabel: 'Read project →',
        tags: ['MATLAB', 'CNN', 'Self-Attention', 'Image Classification'],
        details: [
          'This project classifies static ASL fingerspelling images across 36 classes: the letters A-Z and digits 0-9. A public dataset from Hugging Face is loaded locally through a MATLAB image datastore and normalized to a 400 by 400 RGB input.',
          'The development process began with a basic CNN workflow, then explored data augmentation, training duration, learning rate, dropout, and a custom single-head spatial self-attention layer. The highest recorded validation accuracy in the current experiments is 94.00%.',
          'The current demonstrator performs single-image inference: a user selects an image by its dataset index, the saved SA_net2 model classifies it, and MATLAB displays the predicted label. It is an image-classification prototype rather than continuous sign-language translation.'
        ],
        overviewFacts: [
          { label: 'Classification target', value: '36 static gesture classes covering A-Z and 0-9.' },
          { label: 'Input', value: 'RGB images resized to 400 by 400 pixels.' },
          { label: 'Model work', value: 'CNN training with augmentation, dropout, and custom spatial self-attention experiments.' },
          { label: 'Best recorded result', value: '94.00% validation accuracy; an independent test-set result has not yet been documented.' },
          { label: 'Current interaction', value: 'Single-image prediction from a local ASL dataset, selected by image index.' }
        ],
        links: [
          { label: 'View presentation ↗', url: 'https://www.canva.com/design/DAHJatEpzWk/nstlMZrI2ZfZJ_c39smrTg/view' }
        ],
        videos: [
          { title: 'Sign language recognition demonstration', youtubeId: '01JUBV2v3jM' }
        ],
        image: {
          src: 'assets/images/projects/visual/sign-language/prediction-result.png',
          alt: 'Hand-gesture image with the model prediction label 0',
          className: 'media-contain'
        },
        images: [
          { src: 'assets/images/projects/visual/sign-language/prediction-result.png', alt: 'Hand-gesture image with the model prediction label 0' }
        ]
      },
      {
        id: 'mini-photoshop',
        title: 'Mini Photoshop',
        type: 'Image processing',
        description: 'An image editor I wrote on my own in C++. It resizes, adjusts color, blurs, and detects edges.',
        href: 'projects/project.html?id=mini-photoshop',
        linkLabel: 'Read project →',
        tags: ['C++', 'Image Processing', 'Gaussian Blur', 'Sobel Filter'],
        details: [
          'Load an image, pick a tool, and the result shows in the window right away.',
          'Gaussian blur is sped up with parallel loops and separable convolution. My tests measured about 1.58× and 5.35×. Bilateral filtering uses a lookup table for the color-difference weights.'
        ],
        overviewFacts: [
          { label: 'Resize', value: 'Enlarge or shrink in proportion, or enlarge freely, using bilinear interpolation.' },
          { label: 'Color', value: 'Grayscale, negative, and higher or lower contrast.' },
          { label: 'Filters', value: 'Gaussian blur, bilateral filter (blurs but keeps edges), and Sobel edge detection.' }
        ],
        image: {
          src: 'assets/images/projects/visual/mini-photoshop/sobel-comparison.jpg',
          alt: 'Mini Photoshop interface comparing an original image with its Sobel edge-detection result',
          className: 'media-contain'
        },
        images: [
          { src: 'assets/images/projects/visual/mini-photoshop/sobel-comparison.jpg', alt: 'Original image and Sobel edge-detection result in the Mini Photoshop interface' },
          { src: 'assets/images/projects/visual/mini-photoshop/resize-comparison.jpg', alt: 'Original image with proportional enlargement, proportional reduction, and non-proportional enlargement' },
          { src: 'assets/images/projects/visual/mini-photoshop/contrast-comparison.jpg', alt: 'Original image compared with increased and decreased contrast' },
          { src: 'assets/images/projects/visual/mini-photoshop/grayscale-comparison.jpg', alt: 'Color image and its weighted grayscale conversion' },
          { src: 'assets/images/projects/visual/mini-photoshop/negative-comparison.jpg', alt: 'Original image and its inverted-color negative' },
          { src: 'assets/images/projects/visual/mini-photoshop/gaussian-comparison.jpg', alt: 'Original image and its Gaussian blur result' },
          { src: 'assets/images/projects/visual/mini-photoshop/bilateral-comparison.jpg', alt: 'Original image and its bilateral-filtered result preserving edges while smoothing' }
        ]
      },
      {
        id: 'blender-vfx-movie',
        title: 'Blender VFX / Movie',
        type: 'VFX short film',
        description: 'A short film that puts a headless figure into a real hallway, with effects made in Blender.',
        href: 'projects/project.html?id=blender-vfx-movie&v=20260827-11',
        linkLabel: 'Read project →',
        tags: ['Blender', 'VFX', 'Movie', 'Compositing'],
        details: [
          'The theme is “404 — Where there’s will, there’s a way.” The poster shows a single candle.',
          'The dark hallway is real footage. The headless figure was made in Blender and composited in.'
        ],
        links: [
          { label: 'Watch on YouTube ↗', url: 'https://youtu.be/LgfpdQ-KZZE' }
        ],
        videos: [
          { title: 'Blender VFX / Movie — 404', youtubeId: 'LgfpdQ-KZZE' }
        ],
        image: {
          src: 'assets/images/projects/visual/blender-vfx-movie/hallway-vfx.png',
          alt: 'A dark hallway scene with a headless figure created for the Blender VFX movie'
        },
        images: [
          {
            src: 'assets/images/projects/visual/blender-vfx-movie/hallway-vfx.png',
            alt: 'Final Blender VFX movie frame showing a headless figure in a dark hallway'
          },
          {
            src: 'assets/images/projects/visual/blender-vfx-movie/404-poster.png',
            alt: '404 movie poster featuring a candle and the line Where there is will there is a way'
          }
        ]
      },
      {
        id: 'blender-match-move',
        title: 'Blender VFX / Match Move',
        type: 'Multimedia',
        description: 'A 3D character placed into real footage so that it moves with the camera.',
        href: 'projects/project.html?id=blender-match-move',
        linkLabel: 'Read project →',
        tags: ['Blender', 'Match Move', 'VFX', '3D'],
        details: [
          'The camera movement in the footage is tracked first, so the virtual camera in Blender follows the same path.',
          'Then the 3D character goes in, and its position, lighting, and compositing are adjusted until the perspective matches the shot.'
        ],
        videos: [
          { title: 'Blender match move result', youtubeId: '7tjHvwdO8zc' }
        ],
        image: {
          src: 'assets/images/projects/visual/blender-match-move.jpg',
          alt: 'Blender match move workflow and final character integration',
          className: 'media-contain media-dark'
        }
      }
    ]
  }
];

export const games = [
  {
    "id": "island-resilience",
    "title": "Island Resilience",
    "type": "Educational game · Strategy cards",
    "description": "Trade supplies with two neighboring countries and work together to restore power and communications after a crisis.",
    "href": "projects/island-resilience.html",
    "tags": [
      "JavaScript",
      "Game Design",
      "HCI",
      "Civic Resilience"
    ],
    "image": {
      "src": "assets/images/projects/software/island-resilience/board.jpg",
      "width": 1363,
      "height": 936,
      "alt": "Island Resilience gameplay with the three-country map, shared-service meters and face-up cards"
    },
    "images": [],
    "details": [
      "Island Resilience is an interactive card game built around the international-affairs theme of national defense education. Players represent a harbor, industrial or commercial country in a fictional archipelago, exchanging supplies, technology and funds while facing shipping delays, communication failures and local blackouts. Each country pursues prosperity, but all three must protect shared livelihoods, communications and trust before comparing their final results. This semi-cooperative structure connects individual interests with collective resilience.",
      "The game presents information through an island map, a single row of face-up cards and shared-service meters. Each round begins with fixed supplies and a new card, followed by a public crisis whose severity is determined by a dice throw. Players can negotiate a trade, then drag one card to a highlighted site and confirm its effect. Power Overload and Priority Requisition introduce trade-offs alongside the core actions. Each card has a knowledge button in its upper-right corner, opening background explanations and source links. Completed rounds settle automatically, while players who can still trade keep their opportunity to act. Solo AI, shared-device and room-code modes support individual practice and classroom discussion. Card effects and dice probabilities are teaching abstractions, not predictions of real policies or infrastructure.",
      "Why did you accept that trade? Which crisis did you handle first? How did it affect the other countries? The round log helps you look back. Winning is not a grade, and whether players learn from it still has to be checked through playtests and in class."
    ],
    "links": [
      {
        "play": true,
        "label": "Play Island Resilience",
        "url": "https://thomasyang0318.github.io/island-resilience-play/"
      }
    ]
  },
  {
    id: 'evacuation-72h',
    title: 'Evacuation Countdown: 72 Hours',
    type: 'Disaster preparedness · Browser RPG',
    description: 'Pack and reach the door in 60 seconds, then get through the next 72 hours. The heavier your bag, the faster you tire.',
    href: 'projects/evacuation-72h.html',
    tags: ['HTML Canvas', 'JavaScript', 'Game Design', 'Emergency Preparedness', 'HCI'],
    details: [
      'This original browser game was created as an interactive national defense and disaster-preparedness learning activity. It turns an emergency evacuation scenario into choices players can make and review.',
      'The story begins in one of nine apartment layouts. Players have 60 seconds to pack a limited-capacity emergency bag and reach the exit. Food, drinking water, lighting, medical supplies, and other objects compete for space; heavier bags consume more stamina as the player moves.',
      'After the initial alarm, players follow the evacuation route and encounter residents, volunteers, public information and shelter logistics. Conversations, practical tasks, rest, food and water influence later events and multiple possible endings.',
      'The aim is not to simulate a real emergency perfectly, but to encourage practical readiness, thoughtful information sharing, safe movement and mutual assistance. Actual emergencies require following official guidance.'
    ],
    overviewFacts: [
      { label: 'Format', value: 'Responsive browser game with a pixel-art exploration interface and interactive dialog.' },
      { label: 'Opening challenge', value: '60 seconds; nine apartment layouts; choose supplies and reach the door.' },
      { label: 'Interaction', value: 'Tap or click to move, collect items, use the mini-map, talk to residents, and manage stamina.' },
      { label: 'Learning focus', value: 'Emergency bags, evacuation choices, information checks and community resilience.' }
    ],
    links: [
      { play: true, label: 'Play the game ↗', url: 'https://thomasyang0318.github.io/evacuation-72h/' },
      { label: 'View source on GitHub ↗', url: 'https://github.com/ThomasYang0318/evacuation-72h' }
    ],
    images: [
      { src: 'assets/images/projects/software/evacuation-72h/opening.webp', alt: 'Gameplay screenshot showing the 60-second evacuation preparation briefing' },
      { src: 'assets/images/projects/software/evacuation-72h/hall.webp', alt: 'Gameplay screenshot showing the hallway, the apartment manager and a safe route' },
      { src: 'assets/images/projects/software/evacuation-72h/conversation.webp', alt: 'Gameplay screenshot showing a conversation with a resident and response choices' },
      { src: 'assets/images/projects/software/evacuation-72h/shelter.webp', alt: 'Gameplay screenshot showing the underground shelter and resource management' }
    ],
    image: {
      src: 'assets/images/projects/software/evacuation-72h/cover.webp',
      width: 1200,
      height: 730,
      alt: 'Three real gameplay screenshots of evacuation preparation, shelter life and navigating the hallway'
    }
  }
];

export const featuredProjects = Object.fromEntries(
  projectTracks.map(track => [track.featured.id, track.featured])
);

export const projectLookup = Object.fromEntries(
  projectTracks.flatMap(track => [
    [track.featured.id, { ...track.featured, discipline: track.name }],
    ...track.otherProjects.map(project => [project.id, {
      ...project,
      discipline: track.name,
      images: project.images || [project.image]
    }])
  ]).concat(games.map(game => [game.id, {
    ...game,
    discipline: 'Mini games',
    images: game.images?.length ? game.images : [game.image]
  }]))
);

