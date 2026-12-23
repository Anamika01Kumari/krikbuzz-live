import {build} from 'vite'
import tailwind from 'tailwindcss'
await build({configFile:false,css:{postcss:{plugins:[tailwind({content:['./src/**/*.tsx']})]}}})
