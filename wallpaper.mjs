import { execFileSync, spawnSync } from 'node:child_process'
import { mkdirSync, mkdtempSync, renameSync, rmSync } from 'node:fs'
import { resolve } from 'node:path'

const input = process.argv[2] || 'wallpaper.mp4'
const target = 'public/wallpaper'
const ffmpeg = process.env.FFMPEG || 'ffmpeg'
// On Macs without a global ffmpeg, reuse imageio's already cached binary.
const bin = spawnSync(ffmpeg, ['-version']).error
  ? execFileSync('uv', ['run', '--offline', '--with', 'imageio-ffmpeg', 'python', '-c',
      'import imageio_ffmpeg; print(imageio_ffmpeg.get_ffmpeg_exe())'], { encoding: 'utf8' }).trim()
  : ffmpeg
const temp = mkdtempSync('.wallpaper-')
function encode(name, width, flags) {
  execFileSync(bin, [
    '-v', 'error', '-nostdin', '-i', resolve(input), '-map', '0:v:0', '-map_metadata', '-1',
    '-vf', `scale='min(iw,${width})':-2:flags=lanczos`, ...flags, temp + '/' + name,
  ], { stdio: 'inherit' })
}
try {
  const mp4 = ['-an', '-c:v', 'libx264', '-preset', 'slow', '-pix_fmt', 'yuv420p',
    '-fpsmax', '30', '-movflags', '+faststart']
  encode('sky.mp4', 1440, [...mp4, '-crf', '25', '-maxrate', '2400k', '-bufsize', '4800k'])
  encode('mobile.mp4', 900, [...mp4, '-crf', '26', '-maxrate', '1350k', '-bufsize', '2700k'])
  encode('poster.jpg', 1280, ['-frames:v', '1', '-q:v', '6'])
  // Only replace the published set once all encodes have succeeded.
  mkdirSync(target, { recursive: true })
  for (const name of ['sky.mp4', 'mobile.mp4', 'poster.jpg'])
    renameSync(temp + '/' + name, target + '/' + name)
  console.log('已生成桌面视频、手机视频和首屏静帧：' + target)
} finally {
  rmSync(temp, { recursive: true, force: true })
}
