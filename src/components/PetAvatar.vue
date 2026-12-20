<script setup>
defineProps({ type: { type: String, default: 'cat' }, sleeping: Boolean, sad: Boolean })
</script>

<template>
  <div
    class="pet-art"
    :class="{ 'pet-art--sleeping': sleeping }"
    role="img"
    :aria-label="`${type === 'cat' ? 'Кот' : type === 'dog' ? 'Собака' : 'Черепаха'} ${sleeping ? 'спит' : sad ? 'грустит' : 'доволен'}`"
  >
    <span v-if="sleeping" class="pet-zzz" aria-hidden="true">z<span>z</span><small>z</small></span>
    <svg viewBox="0 0 300 240" aria-hidden="true">
      <ellipse cx="150" cy="216" rx="103" ry="13" fill="#ddd5cc" opacity=".55" />
      <ellipse cx="150" cy="210" rx="112" ry="13" fill="#e9d8bd" />
      <g v-if="type === 'turtle'" class="pet-body">
        <ellipse cx="109" cy="203" rx="17" ry="11" fill="#739a78" />
        <ellipse cx="195" cy="203" rx="17" ry="11" fill="#739a78" />
        <path d="M64 189 Q58 169 79 174" fill="#739a78" />
        <path d="M77 193 C75 96 219 89 224 193Z" fill="#6e9a80" stroke="#456b59" stroke-width="4" />
        <path
          d="M111 132 L143 116 L178 129 L185 168 L149 191 L114 172Z"
          fill="#9bb68a"
          stroke="#456b59"
          stroke-width="3"
        />
        <path
          d="M111 132 L90 127 M178 129 L202 119 M185 168 L221 174 M114 172 L79 180 M149 191 L150 202"
          fill="none"
          stroke="#456b59"
          stroke-width="3"
        />
        <ellipse cx="230" cy="166" rx="36" ry="32" fill="#a9bf88" />
        <path v-if="sleeping" d="M229 158 Q235 166 241 158" class="pet-line" />
        <circle v-else cx="237" cy="157" r="4" fill="#44372e" />
        <path
          :d="sad ? 'M237 180 Q244 173 250 178' : 'M237 176 Q244 183 250 175'"
          class="pet-line"
        />
      </g>
      <g v-else class="pet-body">
        <path
          d="M218 188 Q269 191 251 147 Q244 128 231 141 Q222 150 235 161"
          fill="none"
          :stroke="type === 'dog' ? '#b88461' : '#d6a177'"
          stroke-width="21"
          stroke-linecap="round"
        />
        <ellipse cx="151" cy="173" rx="70" ry="40" :fill="type === 'dog' ? '#c69a77' : '#e5b68b'" />
        <ellipse cx="144" cy="180" rx="41" ry="28" fill="#f7e2c7" />
        <path
          v-if="type === 'cat'"
          d="M85 105 L84 47 Q86 36 96 46 L122 69 M170 71 L194 44 Q203 34 204 48 L204 111"
          fill="#e5b68b"
          stroke="#b6815e"
          stroke-width="3"
          stroke-linejoin="round"
        />
        <path
          v-if="type === 'cat'"
          d="M92 76 L92 51 L112 72 M179 73 L197 51 L197 82"
          fill="#df9b96"
        />
        <ellipse cx="145" cy="113" rx="66" ry="53" :fill="type === 'dog' ? '#d9b18a' : '#e5b68b'" />
        <g v-if="type === 'dog'" fill="#95674d">
          <ellipse cx="86" cy="110" rx="20" ry="43" transform="rotate(12 86 110)" />
          <ellipse cx="202" cy="110" rx="20" ry="43" transform="rotate(-12 202 110)" />
          <ellipse cx="164" cy="103" rx="19" ry="23" opacity=".4" />
        </g>
        <path
          v-if="type === 'cat'"
          d="M134 63 L138 78 M149 61 L149 78 M164 64 L160 79"
          stroke="#bd875f"
          stroke-width="6"
          stroke-linecap="round"
        />
        <ellipse cx="145" cy="135" rx="29" ry="21" fill="#f7e2c7" />
        <g v-if="sleeping" class="pet-line">
          <path d="M111 110 Q120 120 129 110 M160 110 Q169 120 178 110" />
        </g>
        <g v-else fill="#44372e">
          <ellipse cx="120" cy="110" rx="4" :ry="sad ? 4 : 6" />
          <ellipse cx="169" cy="110" rx="4" :ry="sad ? 4 : 6" />
        </g>
        <path d="M139 128 Q145 124 151 128 L145 134Z" fill="#b87572" />
        <path
          :d="sad ? 'M136 144 Q145 137 154 144' : 'M133 138 Q139 145 145 138 Q151 145 157 138'"
          class="pet-line"
        />
        <g v-if="type === 'cat'" stroke="#b6815e" stroke-width="2" stroke-linecap="round">
          <path d="M106 131 L78 125 M105 139 L77 141 M183 131 L210 125 M183 139 L211 141" />
        </g>
        <ellipse cx="111" cy="203" rx="25" ry="12" fill="#f3d9b9" />
        <ellipse cx="175" cy="203" rx="25" ry="12" fill="#f3d9b9" />
        <path
          d="M116 170 L116 195 M173 170 L173 195"
          stroke="#c3946e"
          stroke-width="3"
          stroke-linecap="round"
        />
      </g>
    </svg>
  </div>
</template>
