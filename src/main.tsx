import { createRoot } from 'react-dom/client'
import 'nprogress/nprogress.css'
import 'simplebar-react/dist/simplebar.min.css'
// 全局样式必须先于 @/app 加载：router 在模块初始化时就会触发 NProgress.start()，
// 此时 #nprogress .bar 的颜色规则需要已经生效，否则会先显示 nprogress 默认蓝色再渐变。
import '@/styles/global.css'
import { App } from '@/app'
import { showStartupLoading } from '@/utils/startupLoading'

showStartupLoading()
createRoot(document.getElementById('root')!).render(<App />)
