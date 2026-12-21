/* =========================================================
   Smart Recipe Finder - 2D Cartoon Vector Illustrations
   Consistent pastel colours & transparent backgrounds
   ========================================================= */

const Illustrations = {
  /**
   * Cute Chef Hat icon for the Header Logo
   */
  chefHatLogo() {
    return `
      <svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M18 39C12.5 38 9 33 10.5 27.5C11.8 22.8 16.5 20.5 20.5 21.5C22.2 15.5 27.6 12 32 12C36.4 12 41.8 15.5 43.5 21.5C47.5 20.5 52.2 22.8 53.5 27.5C55 33 51.5 38 46 39V48C46 50.2 44.2 52 42 52H22C19.8 52 18 50.2 18 48V39Z"
              fill="#FFFFFF" stroke="#6E58A8" stroke-width="3" stroke-linejoin="round"/>
        <path d="M18 41H46" stroke="#D9CCFB" stroke-width="3" stroke-linecap="round"/>
        <path d="M25 27V35M32 25V35M39 27V35" stroke="#DFD4FC" stroke-width="2.5" stroke-linecap="round"/>
        <rect x="20" y="42" width="24" height="8" rx="3" fill="#F2ECFF"/>
        <circle cx="49" cy="14" r="2.5" fill="#C7B2F8"/>
      </svg>
    `;
  },

  /**
   * Cute Smiling Cartoon Chef wearing a white uniform and holding a wooden spoon
   */
  chefCharacter() {
    return `
      <svg viewBox="0 0 220 240" fill="none" xmlns="http://www.w3.org/2000/svg">
        <!-- Soft Ground Shadow -->
        <ellipse cx="105" cy="224" rx="58" ry="10" fill="#E6DCFC" opacity="0.7"/>

        <!-- Wooden Spoon held on the right -->
        <g transform="rotate(14 168 122)">
          <rect x="163" y="90" width="9" height="86" rx="4.5" fill="#D49B6A" stroke="#7A5234" stroke-width="2.6"/>
          <ellipse cx="167.5" cy="75" rx="16" ry="22" fill="#E5B180" stroke="#7A5234" stroke-width="2.6"/>
          <ellipse cx="163" cy="70" rx="5" ry="9" fill="#F4CBA4" opacity="0.8"/>
        </g>

        <!-- Chef White Uniform Body -->
        <path d="M58 198C58 164 76 146 105 146C134 146 152 164 152 198C152 206 146 212 138 212H72C64 212 58 206 58 198Z"
              fill="#FFFFFF" stroke="#5E4A8A" stroke-width="3.2" stroke-linejoin="round"/>
        <!-- Uniform Collar & Double-breasted Detail -->
        <path d="M84 148L105 170L126 148" fill="#F4EEFF" stroke="#5E4A8A" stroke-width="2.8" stroke-linejoin="round"/>
        <path d="M105 170V212" stroke="#D9CEFA" stroke-width="2.5" stroke-linecap="round"/>
        <circle cx="94" cy="179" r="3.2" fill="#B195F0"/>
        <circle cx="94" cy="195" r="3.2" fill="#B195F0"/>
        <circle cx="116" cy="179" r="3.2" fill="#B195F0"/>
        <circle cx="116" cy="195" r="3.2" fill="#B195F0"/>

        <!-- Cute Lavender Neckerchief -->
        <path d="M84 147C93 154 117 154 126 147L115 162L105 156L95 162L84 147Z"
              fill="#B398F2" stroke="#5E4A8A" stroke-width="2.6" stroke-linejoin="round"/>

        <!-- Left Arm waving gently -->
        <path d="M64 162C46 164 38 148 45 135C49 128 59 131 60 139C61 146 66 149 72 150"
              fill="#FFFFFF" stroke="#5E4A8A" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
        <circle cx="47" cy="133" r="9.5" fill="#FFE0C8" stroke="#5E4A8A" stroke-width="2.8"/>

        <!-- Right Arm holding Spoon -->
        <path d="M145 162C159 160 172 148 171 134C170 126 161 125 156 131C152 137 146 144 139 147"
              fill="#FFFFFF" stroke="#5E4A8A" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
        <circle cx="166" cy="134" r="9.5" fill="#FFE0C8" stroke="#5E4A8A" stroke-width="2.8"/>

        <!-- Cute Ears -->
        <circle cx="67" cy="112" r="9" fill="#FFD9BE" stroke="#5E4A8A" stroke-width="2.8"/>
        <circle cx="143" cy="112" r="9" fill="#FFD9BE" stroke="#5E4A8A" stroke-width="2.8"/>

        <!-- Chef Head -->
        <rect x="69" y="74" width="72" height="72" rx="34" fill="#FFE4CF" stroke="#5E4A8A" stroke-width="3.2"/>

        <!-- Soft Hair Peek -->
        <path d="M73 94C77 80 90 74 105 74C120 74 133 80 137 94C127 88 117 91 105 87C93 91 83 88 73 94Z"
              fill="#8B6F5C"/>

        <!-- Happy Eyes & Rosy Cheeks -->
        <circle cx="91" cy="109" r="4.2" fill="#463566"/>
        <circle cx="119" cy="109" r="4.2" fill="#463566"/>
        <circle cx="92.5" cy="107.5" r="1.4" fill="#FFFFFF"/>
        <circle cx="120.5" cy="107.5" r="1.4" fill="#FFFFFF"/>
        <ellipse cx="81" cy="118" rx="6.5" ry="4" fill="#FFA9B8" opacity="0.65"/>
        <ellipse cx="129" cy="118" rx="6.5" ry="4" fill="#FFA9B8" opacity="0.65"/>

        <!-- Warm Smile -->
        <path d="M97 121C101 127 109 127 113 121" stroke="#463566" stroke-width="3" stroke-linecap="round"/>

        <!-- Puffy White Chef Hat -->
        <path d="M71 76C58 73 53 60 58 49C62 40 72 37 79 40C83 25 94 18 105 18C116 18 127 25 131 40C138 37 148 40 152 49C157 60 152 73 139 76V84C139 87 136 90 132 90H78C74 90 71 87 71 84V76Z"
              fill="#FFFFFF" stroke="#5E4A8A" stroke-width="3.2" stroke-linejoin="round"/>
        <path d="M72 78H138" stroke="#E0D4FC" stroke-width="3.5" stroke-linecap="round"/>
        <path d="M90 42V58M105 37V58M120 42V58" stroke="#EAE3FC" stroke-width="2.8" stroke-linecap="round"/>
      </svg>
    `;
  },

  /**
   * Cute Pastel Cooking Pot with Animated Steam Wisps
   */
  cookingPot() {
    return `
      <svg viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg">
        <!-- Animated Steam Wisps -->
        <path class="steam-wisp" d="M44 40C40 32 48 26 44 18" stroke="#C5B0F7" stroke-width="3.2" stroke-linecap="round"/>
        <path class="steam-wisp steam-wisp-2" d="M60 36C56 27 65 21 60 12" stroke="#B296F2" stroke-width="3.2" stroke-linecap="round"/>
        <path class="steam-wisp steam-wisp-3" d="M76 40C72 32 80 26 76 18" stroke="#C5B0F7" stroke-width="3.2" stroke-linecap="round"/>

        <!-- Pot Handles -->
        <path d="M22 65C15 65 13 73 20 75" stroke="#5E4A8A" stroke-width="3.2" stroke-linecap="round"/>
        <path d="M98 65C105 65 107 73 100 75" stroke="#5E4A8A" stroke-width="3.2" stroke-linecap="round"/>

        <!-- Pot Body -->
        <path d="M24 58H96V83C96 94 87 102 76 102H44C33 102 24 94 24 83V58Z"
              fill="#C7B2F8" stroke="#5E4A8A" stroke-width="3"/>
        <path d="M32 68V83C32 89 36 93 41 94" stroke="#E7DEFD" stroke-width="3" stroke-linecap="round"/>

        <!-- Simmering Broth / Veggie Rim -->
        <ellipse cx="60" cy="58" rx="36" ry="8" fill="#FFF3D6" stroke="#5E4A8A" stroke-width="2.8"/>
        <circle cx="48" cy="57" r="4" fill="#FF8C7A"/>
        <circle cx="62" cy="59" r="3.8" fill="#82D19C"/>
        <circle cx="74" cy="56" r="3.5" fill="#FFB86C"/>

        <!-- Cute Smile on Pot -->
        <circle cx="51" cy="79" r="2.5" fill="#5E4A8A"/>
        <circle cx="69" cy="79" r="2.5" fill="#5E4A8A"/>
        <path d="M56 84C58 87 62 87 64 84" stroke="#5E4A8A" stroke-width="2.4" stroke-linecap="round"/>
      </svg>
    `;
  },

  /**
   * Floating Cartoon Vegetables (Tomato, Carrot, Onion, Potato, Broccoli)
   */
  tomato() {
    return `
      <svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M32 14C27 10 21 12 23 17C28 17 30 18 32 20C34 18 36 17 41 17C43 12 37 10 32 14Z" fill="#7ED39B" stroke="#4D3D70" stroke-width="2.4" stroke-linejoin="round"/>
        <path d="M32 9V16" stroke="#4D3D70" stroke-width="2.4" stroke-linecap="round"/>
        <ellipse cx="32" cy="36" rx="20" ry="18" fill="#FF867C" stroke="#4D3D70" stroke-width="2.6"/>
        <ellipse cx="23" cy="29" rx="4" ry="2.5" transform="rotate(-25 23 29)" fill="#FFC0BA"/>
        <circle cx="26" cy="37" r="2.2" fill="#4D3D70"/>
        <circle cx="38" cy="37" r="2.2" fill="#4D3D70"/>
        <path d="M29 42C31 44 33 44 35 42" stroke="#4D3D70" stroke-width="2.2" stroke-linecap="round"/>
      </svg>
    `;
  },

  carrot() {
    return `
      <svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M32 18C28 10 22 10 24 17M32 18C32 8 38 8 36 17M32 18C38 11 44 13 38 19" stroke="#6FCF97" stroke-width="3" stroke-linecap="round"/>
        <path d="M20 24C20 19 25 17 32 17C39 17 44 19 44 24L35 53C34 56 30 56 29 53L20 24Z"
              fill="#FFB36B" stroke="#4D3D70" stroke-width="2.6" stroke-linejoin="round"/>
        <path d="M24 27H30M34 36H39" stroke="#FFD6AE" stroke-width="2.2" stroke-linecap="round"/>
        <circle cx="28" cy="31" r="2" fill="#4D3D70"/>
        <circle cx="36" cy="31" r="2" fill="#4D3D70"/>
        <path d="M30 35C31.5 37 32.5 37 34 35" stroke="#4D3D70" stroke-width="2" stroke-linecap="round"/>
      </svg>
    `;
  },

  onion() {
    return `
      <svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M32 10C30 14 31 18 32 19C33 18 34 14 32 10Z" fill="#90D6A6" stroke="#4D3D70" stroke-width="2.2" stroke-linejoin="round"/>
        <path d="M32 18C38 22 49 28 49 39C49 49 41 54 32 54C23 54 15 49 15 39C15 28 26 22 32 18Z"
              fill="#DFC5FA" stroke="#4D3D70" stroke-width="2.6" stroke-linejoin="round"/>
        <path d="M24 28C21 33 21 43 25 48" stroke="#F4EAFF" stroke-width="2.4" stroke-linecap="round"/>
        <circle cx="27" cy="38" r="2.1" fill="#4D3D70"/>
        <circle cx="37" cy="38" r="2.1" fill="#4D3D70"/>
        <path d="M30 43C31.5 45 32.5 45 34 43" stroke="#4D3D70" stroke-width="2.1" stroke-linecap="round"/>
      </svg>
    `;
  },

  potato() {
    return `
      <svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M16 34C15 22 25 16 35 17C46 18 51 27 49 37C47 46 37 51 27 49C19 47 17 41 16 34Z"
              fill="#F3D6A4" stroke="#4D3D70" stroke-width="2.6"/>
        <circle cx="24" cy="24" r="1.6" fill="#C9A36B"/>
        <circle cx="41" cy="41" r="1.8" fill="#C9A36B"/>
        <circle cx="27" cy="33" r="2.1" fill="#4D3D70"/>
        <circle cx="37" cy="33" r="2.1" fill="#4D3D70"/>
        <ellipse cx="23" cy="37" rx="3" ry="1.8" fill="#FFA9B8" opacity="0.6"/>
        <ellipse cx="41" cy="37" rx="3" ry="1.8" fill="#FFA9B8" opacity="0.6"/>
        <path d="M30 38C31.5 40 32.5 40 34 38" stroke="#4D3D70" stroke-width="2.1" stroke-linecap="round"/>
      </svg>
    `;
  },

  broccoli() {
    return `
      <svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M27 36H37L35 53C35 55 29 55 29 53L27 36Z" fill="#B6E6BE" stroke="#4D3D70" stroke-width="2.5" stroke-linejoin="round"/>
        <circle cx="22" cy="29" r="9.5" fill="#7FD69B" stroke="#4D3D70" stroke-width="2.5"/>
        <circle cx="42" cy="29" r="9.5" fill="#7FD69B" stroke="#4D3D70" stroke-width="2.5"/>
        <circle cx="32" cy="21" r="11" fill="#8FE0A9" stroke="#4D3D70" stroke-width="2.5"/>
        <circle cx="32" cy="30" r="10" fill="#8FE0A9"/>
        <circle cx="28" cy="27" r="2" fill="#4D3D70"/>
        <circle cx="36" cy="27" r="2" fill="#4D3D70"/>
        <path d="M30 31.5C31.5 33 32.5 33 34 31.5" stroke="#4D3D70" stroke-width="2" stroke-linecap="round"/>
      </svg>
    `;
  },

  /**
   * Empty State: Cute Cartoon Cooking Bowl with Vegetables
   */
  emptyBowl() {
    return `
      <svg viewBox="0 0 180 150" fill="none" xmlns="http://www.w3.org/2000/svg">
        <!-- Shadow -->
        <ellipse cx="90" cy="136" rx="54" ry="8" fill="#EAE2FC"/>

        <!-- Veggies peeking out of the bowl -->
        <!-- Broccoli -->
        <circle cx="58" cy="64" r="14" fill="#88DCA3" stroke="#534278" stroke-width="2.8"/>
        <circle cx="48" cy="70" r="10" fill="#7AD196" stroke="#534278" stroke-width="2.8"/>

        <!-- Carrot -->
        <path d="M108 38C114 36 119 41 117 47L108 75L96 71L108 38Z" fill="#FFB36B" stroke="#534278" stroke-width="2.8" stroke-linejoin="round"/>
        <path d="M115 38L121 30M117 41L126 37" stroke="#7AD196" stroke-width="2.8" stroke-linecap="round"/>

        <!-- Tomato -->
        <circle cx="88" cy="60" r="16" fill="#FF897F" stroke="#534278" stroke-width="2.8"/>
        <path d="M88 45L84 41M88 45L92 41" stroke="#7AD196" stroke-width="2.8" stroke-linecap="round"/>

        <!-- Onion -->
        <circle cx="122" cy="68" r="13" fill="#DEC3FA" stroke="#534278" stroke-width="2.8"/>

        <!-- Cute Cooking Bowl -->
        <path d="M32 76H148C148 109 124 128 90 128C56 128 32 109 32 76Z"
              fill="#FFFFFF" stroke="#534278" stroke-width="3.2" stroke-linejoin="round"/>
        <path d="M36 88H144" stroke="#E5DAFD" stroke-width="6" stroke-linecap="round"/>
        <path d="M28 76H152" stroke="#534278" stroke-width="3.2" stroke-linecap="round"/>

        <!-- Friendly Bowl Face -->
        <circle cx="76" cy="103" r="3" fill="#534278"/>
        <circle cx="104" cy="103" r="3" fill="#534278"/>
        <ellipse cx="67" cy="109" rx="5" ry="3" fill="#FFB0C0" opacity="0.7"/>
        <ellipse cx="113" cy="109" rx="5" ry="3" fill="#FFB0C0" opacity="0.7"/>
        <path d="M84 109C87 113 93 113 96 109" stroke="#534278" stroke-width="2.6" stroke-linecap="round"/>
      </svg>
    `;
  },

  /**
   * 2D Cartoon Recipe Dish Illustrations (No realistic food photos!)
   * Mapped cleanly to dish type based on category & title keywords.
   */
  dishes: {
    breakfast() {
      return `
        <svg viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg">
          <circle cx="60" cy="64" r="44" fill="#FFFFFF" stroke="#64518E" stroke-width="3"/>
          <circle cx="60" cy="64" r="34" fill="#FAF6FF" stroke="#E5DAFC" stroke-width="2"/>
          <!-- Pancakes / Toast -->
          <rect x="33" y="43" width="32" height="28" rx="8" fill="#F8D29D" stroke="#64518E" stroke-width="2.6"/>
          <rect x="40" y="50" width="12" height="10" rx="3" fill="#FFE793" stroke="#64518E" stroke-width="2"/>
          <!-- Sunny Side Up Egg -->
          <path d="M68 48C78 44 89 52 87 63C85 73 74 79 63 75C55 72 56 54 68 48Z" fill="#FFFFFF" stroke="#64518E" stroke-width="2.6"/>
          <circle cx="73" cy="61" r="8.5" fill="#FFC95C" stroke="#64518E" stroke-width="2.4"/>
          <circle cx="70" cy="58" r="2" fill="#FFF3C4"/>
          <!-- Berry garnish -->
          <circle cx="44" cy="80" r="5" fill="#FF8696" stroke="#64518E" stroke-width="2.2"/>
          <circle cx="53" cy="82" r="4.5" fill="#9D83E8" stroke="#64518E" stroke-width="2.2"/>
        </svg>
      `;
    },

    pasta() {
      return `
        <svg viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path class="steam-wisp" d="M48 34C45 27 52 22 48 16" stroke="#C5B0F7" stroke-width="2.8" stroke-linecap="round"/>
          <path class="steam-wisp steam-wisp-2" d="M72 34C69 27 76 22 72 16" stroke="#C5B0F7" stroke-width="2.8" stroke-linecap="round"/>
          <!-- Pasta Mound -->
          <ellipse cx="60" cy="58" rx="33" ry="18" fill="#FFE08B" stroke="#64518E" stroke-width="2.8"/>
          <path d="M36 56C44 48 56 62 66 50C74 44 82 54 86 58" stroke="#E8B954" stroke-width="2.5" stroke-linecap="round"/>
          <!-- Tomato Sauce & Basil -->
          <ellipse cx="60" cy="53" rx="16" ry="9" fill="#FF847A" stroke="#64518E" stroke-width="2.4"/>
          <path d="M58 46C55 39 63 36 65 44C62 47 59 48 58 46Z" fill="#7ED39B" stroke="#64518E" stroke-width="2.2"/>
          <!-- Bowl -->
          <path d="M22 62H98C96 86 81 98 60 98C39 98 24 86 22 62Z" fill="#FFFFFF" stroke="#64518E" stroke-width="3"/>
          <path d="M27 72H93" stroke="#E5DAFC" stroke-width="5" stroke-linecap="round"/>
        </svg>
      `;
    },

    soup() {
      return `
        <svg viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path class="steam-wisp" d="M46 36C43 29 50 23 46 16" stroke="#C5B0F7" stroke-width="2.8" stroke-linecap="round"/>
          <path class="steam-wisp steam-wisp-2" d="M61 32C58 25 65 19 61 12" stroke="#B296F2" stroke-width="2.8" stroke-linecap="round"/>
          <path class="steam-wisp steam-wisp-3" d="M76 36C73 29 80 23 76 16" stroke="#C5B0F7" stroke-width="2.8" stroke-linecap="round"/>
          <!-- Bowl Rim & Creamy Soup -->
          <ellipse cx="60" cy="58" rx="38" ry="13" fill="#FFD39E" stroke="#64518E" stroke-width="3"/>
          <circle cx="48" cy="57" r="4" fill="#82D19C"/>
          <circle cx="64" cy="59" r="4.5" fill="#FF8C7A"/>
          <rect x="69" y="51" width="9" height="7" rx="2" fill="#FFF7DF" stroke="#64518E" stroke-width="2"/>
          <!-- Bowl Body -->
          <path d="M22 58C22 86 38 98 60 98C82 98 98 86 98 58" fill="#EFE8FF" stroke="#64518E" stroke-width="3"/>
          <ellipse cx="60" cy="99" rx="18" ry="4" fill="#D9CCFB"/>
        </svg>
      `;
    },

    curry() {
      return `
        <svg viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path class="steam-wisp" d="M50 32C47 26 53 20 50 14" stroke="#C5B0F7" stroke-width="2.8" stroke-linecap="round"/>
          <path class="steam-wisp steam-wisp-2" d="M70 32C67 26 73 20 70 14" stroke="#C5B0F7" stroke-width="2.8" stroke-linecap="round"/>
          <!-- Pot Handles -->
          <path d="M22 58C15 58 15 68 22 68" stroke="#64518E" stroke-width="3" stroke-linecap="round"/>
          <path d="M98 58C105 58 105 68 98 68" stroke="#64518E" stroke-width="3" stroke-linecap="round"/>
          <!-- Curry Pot -->
          <path d="M23 54H97V75C97 89 83 98 60 98C37 98 23 89 23 75V54Z" fill="#FFFFFF" stroke="#64518E" stroke-width="3"/>
          <ellipse cx="60" cy="54" rx="37" ry="11" fill="#FFB26B" stroke="#64518E" stroke-width="2.8"/>
          <circle cx="48" cy="53" r="4" fill="#FFF3D6"/>
          <circle cx="64" cy="55" r="4.5" fill="#7ED39B"/>
          <circle cx="74" cy="51" r="3.5" fill="#FF8278"/>
          <path d="M35 76H85" stroke="#E5DAFC" stroke-width="5" stroke-linecap="round"/>
        </svg>
      `;
    },

    salad() {
      return `
        <svg viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg">
          <!-- Fresh Leafy Base -->
          <circle cx="43" cy="52" r="14" fill="#8FE0A9" stroke="#64518E" stroke-width="2.6"/>
          <circle cx="77" cy="52" r="14" fill="#7BD497" stroke="#64518E" stroke-width="2.6"/>
          <circle cx="60" cy="46" r="16" fill="#9EE7B6" stroke="#64518E" stroke-width="2.6"/>
          <!-- Cherry Tomatoes & Carrot Slices -->
          <circle cx="49" cy="53" r="6.5" fill="#FF867C" stroke="#64518E" stroke-width="2.2"/>
          <circle cx="71" cy="54" r="6" fill="#FFB36B" stroke="#64518E" stroke-width="2.2"/>
          <circle cx="60" cy="44" r="5" fill="#DFC5FA" stroke="#64518E" stroke-width="2"/>
          <!-- Salad Bowl -->
          <path d="M23 58H97C94 84 79 97 60 97C41 97 26 84 23 58Z" fill="#FFFFFF" stroke="#64518E" stroke-width="3"/>
          <path d="M29 69H91" stroke="#E3F7ED" stroke-width="6" stroke-linecap="round"/>
        </svg>
      `;
    },

    sandwich() {
      return `
        <svg viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg">
          <ellipse cx="60" cy="96" rx="38" ry="8" fill="#EAE2FC"/>
          <!-- Top Bun -->
          <path d="M28 54C28 36 42 27 60 27C78 27 92 36 92 54H28Z" fill="#F8CE8C" stroke="#64518E" stroke-width="2.8" stroke-linejoin="round"/>
          <circle cx="48" cy="39" r="1.8" fill="#FFF7E2"/>
          <circle cx="62" cy="36" r="1.8" fill="#FFF7E2"/>
          <circle cx="73" cy="41" r="1.8" fill="#FFF7E2"/>
          <!-- Lettuce & Tomato & Cheese -->
          <path d="M24 58C30 53 36 62 42 57C48 52 54 62 60 57C66 52 72 62 78 57C84 52 90 61 96 58" stroke="#7AD196" stroke-width="6" stroke-linecap="round"/>
          <rect x="27" y="62" width="66" height="9" rx="4.5" fill="#FF867C" stroke="#64518E" stroke-width="2.4"/>
          <path d="M27 71H93L82 79L70 71H27Z" fill="#FFE07D" stroke="#64518E" stroke-width="2.4" stroke-linejoin="round"/>
          <!-- Bottom Bun -->
          <path d="M28 75H92V83C92 88 87 92 82 92H38C33 92 28 88 28 83V75Z" fill="#F8CE8C" stroke="#64518E" stroke-width="2.8"/>
        </svg>
      `;
    },

    seafood() {
      return `
        <svg viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg">
          <circle cx="60" cy="62" r="43" fill="#FFFFFF" stroke="#64518E" stroke-width="3"/>
          <circle cx="60" cy="62" r="33" fill="#F5FAFF" stroke="#DCEBFF" stroke-width="2"/>
          <!-- Cute Grilled Salmon / Fish -->
          <path d="M35 64C42 46 66 44 84 57C76 74 52 79 35 64Z" fill="#FFA185" stroke="#64518E" stroke-width="2.6" stroke-linejoin="round"/>
          <path d="M84 57L94 49V67L84 57Z" fill="#FFA185" stroke="#64518E" stroke-width="2.6" stroke-linejoin="round"/>
          <path d="M49 54L53 67M60 52L64 67M70 53L73 64" stroke="#FFD6C7" stroke-width="2.4" stroke-linecap="round"/>
          <!-- Lemon Slice & Herb -->
          <circle cx="48" cy="77" r="9" fill="#FFE27A" stroke="#64518E" stroke-width="2.2"/>
          <circle cx="71" cy="44" r="5" fill="#82D19C" stroke="#64518E" stroke-width="2"/>
        </svg>
      `;
    },

    dessert() {
      return `
        <svg viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg">
          <ellipse cx="60" cy="99" rx="30" ry="6" fill="#EAE2FC"/>
          <!-- Cupcake Wrapper -->
          <path d="M35 64H85L79 94C78 96 76 97 74 97H46C44 97 42 96 41 94L35 64Z" fill="#DFC5FA" stroke="#64518E" stroke-width="2.8" stroke-linejoin="round"/>
          <path d="M47 67L50 93M60 67V93M73 67L70 93" stroke="#BFA2EE" stroke-width="2.4" stroke-linecap="round"/>
          <!-- Pastel Frosting Swirl -->
          <path d="M31 62C31 53 38 48 45 48C46 39 53 34 60 34C67 34 74 39 75 48C82 48 89 53 89 62C89 67 84 70 79 70H41C36 70 31 67 31 62Z"
                fill="#FFE4EC" stroke="#64518E" stroke-width="2.8" stroke-linejoin="round"/>
          <!-- Cherry on Top -->
          <circle cx="60" cy="30" r="7" fill="#FF7B93" stroke="#64518E" stroke-width="2.4"/>
          <path d="M60 23C62 18 66 16 69 17" stroke="#64518E" stroke-width="2.4" stroke-linecap="round"/>
          <circle cx="48" cy="56" r="2" fill="#9A7CE8"/>
          <circle cx="71" cy="57" r="2" fill="#7ED39B"/>
        </svg>
      `;
    },

    skillet() {
      return `
        <svg viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg">
          <circle cx="60" cy="62" r="43" fill="#FFFFFF" stroke="#64518E" stroke-width="3"/>
          <circle cx="60" cy="62" r="33" fill="#FFF9EF" stroke="#F6E5CC" stroke-width="2"/>
          <!-- Roasted Main & Veggies -->
          <ellipse cx="56" cy="60" rx="20" ry="14" fill="#F0B17A" stroke="#64518E" stroke-width="2.6"/>
          <path d="M74 63L87 69" stroke="#FFF4E0" stroke-width="6" stroke-linecap="round"/>
          <circle cx="43" cy="76" r="7" fill="#82D19C" stroke="#64518E" stroke-width="2.2"/>
          <circle cx="59" cy="79" r="6" fill="#FF867C" stroke="#64518E" stroke-width="2.2"/>
          <circle cx="73" cy="45" r="5" fill="#FFE08B" stroke="#64518E" stroke-width="2.2"/>
        </svg>
      `;
    },
  },

  /**
   * Pick the best 2D cartoon illustration for a given recipe
   * based on its category and title keywords.
   */
  getRecipeIllustration(recipe) {
    const title = (recipe.name || "").toLowerCase();
    const category = (recipe.rawCategory || recipe.category || "").toLowerCase();

    if (
      category === "breakfast" ||
      /egg|omelette|pancake|waffle|toast|frittata|breakfast|porridge/.test(title)
    ) {
      return this.dishes.breakfast();
    }
    if (
      category === "pasta" ||
      /pasta|spaghetti|lasagne|lasagna|penne|macaroni|noodle|fettuccine|ramen/.test(title)
    ) {
      return this.dishes.pasta();
    }
    if (/soup|chowder|broth|bisque|minestrone|stew/.test(title)) {
      return this.dishes.soup();
    }
    if (
      category === "dessert" ||
      /cake|tart|pie|pudding|brownie|cookie|muffin|cupcake|sweet|cheesecake/.test(title)
    ) {
      return this.dishes.dessert();
    }
    if (/salad|slaw|bowl|tabbouleh/.test(title) || category === "vegan") {
      return this.dishes.salad();
    }
    if (/burger|sandwich|wrap|taco|toastie|sub|quesadilla|pizza/.test(title)) {
      return this.dishes.sandwich();
    }
    if (
      category === "seafood" ||
      /fish|salmon|tuna|shrimp|prawn|cod|crab|seafood|paella/.test(title)
    ) {
      return this.dishes.seafood();
    }
    if (/curry|masala|tikka|korma|chili|tagine|casserole|rice|biryani|risotto/.test(title)) {
      return this.dishes.curry();
    }
    return this.dishes.skillet();
  },
};

