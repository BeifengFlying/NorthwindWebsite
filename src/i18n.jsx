import React, { createContext, useContext, useLayoutEffect, useMemo, useState } from 'react'
import { Languages } from 'lucide-react'

export const locales = {
  'zh-Hans': '简体中文', 'zh-Hant': '繁體中文', en: 'English', ja: '日本語',
  ko: '한국어', ru: 'Русский', fr: 'Français', de: 'Deutsch',
}

// Keys are the Simplified Chinese UI strings. Columns: 繁中 / EN / JA / KO / RU / FR / DE.
// Only explicit UI labels use this table, never Markdown or user-supplied text.
const messages = {
  '语言': ['語言', 'Language', '言語', '언어', 'Язык', 'Langue', 'Sprache'],
  '首页': ['首頁', 'Home', 'ホーム', '홈', 'Главная', 'Accueil', 'Start'],
  '摄影集': ['攝影集', 'Photos', '写真', '사진', 'Фото', 'Photos', 'Fotos'],
  '音乐': ['音樂', 'Music', '音楽', '음악', 'Музыка', 'Musique', 'Musik'],
  '游戏墙': ['遊戲牆', 'Games', 'ゲーム', '게임', 'Игры', 'Jeux', 'Spiele'],
  '博客': ['部落格', 'Blog', 'ブログ', '블로그', 'Блог', 'Blog', 'Blog'],
  '源码': ['原始碼', 'Source', 'ソース', '소스', 'Код', 'Source', 'Code'],
  '框架许可': ['框架授權', 'Framework license', 'フレームワークのライセンス', '프레임워크 라이선스', 'Лицензия фреймворка', 'Licence du framework', 'Framework-Lizenz'],
  '许可署名与声明': ['授權與聲明', 'Attributions and notices', '帰属と表記', '저작권 및 고지', 'Авторство и уведомления', 'Crédits et mentions', 'Urheber und Hinweise'],
  '主导航': ['主導覽', 'Main navigation', 'メインナビ', '기본 탐색', 'Основная навигация', 'Navigation principale', 'Hauptnavigation'],
  '导航菜单': ['導覽選單', 'Navigation menu', 'メニュー', '메뉴', 'Меню', 'Menu', 'Menü'],
  '切换到日间模式': ['切換至淺色模式', 'Use light mode', 'ライトモードに切り替え', '라이트 모드로 전환', 'Светлая тема', 'Mode clair', 'Heller Modus'],
  '切换到夜间模式': ['切換至深色模式', 'Use dark mode', 'ダークモードに切り替え', '다크 모드로 전환', 'Тёмная тема', 'Mode sombre', 'Dunkler Modus'],
  '关闭': ['關閉', 'Close', '閉じる', '닫기', 'Закрыть', 'Fermer', 'Schließen'],
  '调整蒙版': ['調整遮罩', 'Adjust overlay', 'マスクの調整', '마스크 조절', 'Настройка маски', 'Régler le masque', 'Maske anpassen'],
  '弧形蒙版高度': ['弧形遮罩高度', 'Curve height', 'カーブの高さ', '곡선 높이', 'Высота дуги', 'Hauteur de la courbe', 'Bogenhöhe'],
  '恢复默认高度': ['還原預設高度', 'Reset height', '高さをリセット', '높이 초기화', 'Сбросить высоту', 'Réinitialiser la hauteur', 'Höhe zurücksetzen'],
  '复制主页链接': ['複製首頁連結', 'Copy homepage link', 'ホームのリンクをコピー', '홈 링크 복사', 'Копировать ссылку на главную', 'Copier le lien de l’accueil', 'Startseitenlink kopieren'],
  '链接已复制': ['已複製連結', 'Link copied', 'リンクをコピーしました', '링크 복사됨', 'Ссылка скопирована', 'Lien copié', 'Link kopiert'],
  '查看名片': ['查看名片', 'View profile card', '名刺を見る', '프로필 카드 보기', 'Показать визитку', 'Voir la carte', 'Visitenkarte öffnen'],
  '头像': ['頭像', 'Avatar', 'アバター', '프로필 사진', 'Аватар', 'Avatar', 'Profilbild'],
  '播放壁纸': ['播放桌布', 'Play wallpaper', '壁紙を再生', '배경 재생', 'Запустить обои', 'Animer le fond', 'Hintergrund abspielen'],
  '暂停壁纸': ['暫停桌布', 'Pause wallpaper', '壁紙を一時停止', '배경 일시 정지', 'Остановить обои', 'Figer le fond', 'Hintergrund anhalten'],
  '播放失败，点击重试': ['播放失敗，點按重試', 'Playback failed. Retry', '再生失敗。再試行', '재생 실패. 다시 시도', 'Ошибка. Повторить', 'Échec. Réessayer', 'Fehler. Erneut versuchen'],
  '返回首页': ['返回首頁', 'Back home', 'ホームに戻る', '홈으로', 'На главную', 'Retour à l’accueil', 'Zur Startseite'],
  '欣赏壁纸': ['欣賞桌布', 'View wallpaper', '壁紙だけを表示', '배경만 보기', 'Показать обои', 'Voir le fond', 'Hintergrund anzeigen'],
  '双面名片': ['雙面名片', 'Profile card', '両面名刺', '양면 명함', 'Визитка', 'Carte de visite', 'Visitenkarte'],
  '拖动贴纸，轻点贴回名片': ['拖曳貼紙，輕點貼回名片', 'Drag to move, tap to reattach', 'ドラッグで移動、タップで戻す', '드래그하여 이동, 탭하여 다시 붙이기', 'Перетащите наклейку или нажмите, чтобы вернуть', 'Faites glisser ou touchez pour recoller', 'Ziehen zum Verschieben, Tippen zum Anheften'],
  '拖动撕下贴纸': ['拖曳撕下貼紙', 'Drag to peel off', 'ドラッグしてはがす', '드래그하여 떼기', 'Потяните, чтобы отклеить', 'Faire glisser pour décoller', 'Zum Ablösen ziehen'],
  'GitHub 二维码': ['GitHub QR 碼', 'GitHub QR code', 'GitHub QRコード', 'GitHub QR 코드', 'QR-код GitHub', 'Code QR GitHub', 'GitHub-QR-Code'],
  '精选作品': ['精選作品', 'Featured work', '主な作品', '주요 작품', 'Избранные работы', 'Projets à la une', 'Ausgewählte Projekte'],
  '返回正面': ['返回正面', 'Show front', '表に戻す', '앞면 보기', 'На лицевую сторону', 'Voir le recto', 'Vorderseite'],
  '翻面看作品': ['翻面看作品', 'View projects', '裏面の作品を見る', '작품 보기', 'Смотреть работы', 'Voir les projets', 'Projekte ansehen'],
  '题解合集': ['題解集', 'Solutions', '解説集', '풀이 모음', 'Решения', 'Solutions', 'Lösungen'],
  '开启背景音乐': ['開啟背景音樂', 'Play background music', 'BGMを再生', '배경 음악 켜기', 'Включить фоновую музыку', 'Activer la musique de fond', 'Hintergrundmusik an'],
  '关闭背景音乐': ['關閉背景音樂', 'Pause background music', 'BGMを停止', '배경 음악 끄기', 'Выключить фоновую музыку', 'Couper la musique de fond', 'Hintergrundmusik aus'],
  '歌曲播放中，背景音乐暂歇': ['歌曲播放中，背景音樂暫停', 'Background music paused during playback', '楽曲の再生中はBGMを停止します', '곡 재생 중 배경 음악 일시 정지', 'Фоновая музыка на паузе', 'Musique de fond en pause', 'Hintergrundmusik pausiert'],
  '歌曲暂停后继续播放背景音乐': ['歌曲暫停後繼續播放背景音樂', 'Background music resumes when paused', '楽曲の停止後にBGMを再開します', '곡을 멈추면 배경 음악이 재생됩니다', 'Фоновая музыка вернётся после паузы', 'La musique de fond reprendra à la pause', 'Hintergrundmusik läuft nach der Pause weiter'],
  '歌曲播放中，背景音乐已关闭': ['歌曲播放中，背景音樂已關閉', 'Track playing, background music off', '楽曲を再生中。BGMはオフです', '곡 재생 중, 배경 음악 꺼짐', 'Играет трек. Фоновая музыка выключена', 'Lecture en cours, fond sonore désactivé', 'Titel läuft, Hintergrundmusik aus'],
  '音乐播放失败，点击重试': ['音樂播放失敗，點按重試', 'Playback failed. Tap to retry', '再生失敗。タップして再試行', '재생 실패. 탭하여 재시도', 'Не удалось воспроизвести. Повторить', 'Échec de lecture. Touchez pour réessayer', 'Wiedergabefehler. Zum Wiederholen tippen'],
  '请用设备音量键调节': ['請用裝置音量鍵調整', 'Use the device volume buttons', '端末の音量ボタンで調整してください', '기기 음량 버튼을 사용하세요', 'Используйте кнопки громкости', 'Utilisez les boutons de volume', 'Lautstärketasten am Gerät verwenden'],
  '背景音乐音量': ['背景音樂音量', 'Background volume', 'BGM音量', '배경 음악 음량', 'Громкость фоновой музыки', 'Volume du fond sonore', 'Hintergrundlautstärke'],
  '复制照片链接': ['複製相片連結', 'Copy photo link', '写真のリンクをコピー', '사진 링크 복사', 'Копировать ссылку на фото', 'Copier le lien de la photo', 'Fotolink kopieren'],
  '已复制': ['已複製', 'Copied', 'コピー済み', '복사됨', 'Скопировано', 'Copié', 'Kopiert'],
  '复制链接': ['複製連結', 'Copy link', 'リンクをコピー', '링크 복사', 'Копировать ссылку', 'Copier le lien', 'Link kopieren'],
  '查看照片': ['查看相片', 'View photo', '写真を見る', '사진 보기', 'Просмотр фото', 'Voir la photo', 'Foto ansehen'],
  '上一张': ['上一張', 'Previous photo', '前の写真', '이전 사진', 'Предыдущее фото', 'Photo précédente', 'Vorheriges Foto'],
  '下一张': ['下一張', 'Next photo', '次の写真', '다음 사진', 'Следующее фото', 'Photo suivante', 'Nächstes Foto'],
  '# 张照片': ['# 張相片', 'Photos: #', '写真 # 枚', '사진 #장', 'Фото: #', 'Photos : #', 'Fotos: #'],
  '暂无照片': ['尚無相片', 'No photos yet', '写真はまだありません', '사진이 없습니다', 'Пока нет фото', 'Pas encore de photos', 'Noch keine Fotos'],
  '常玩': ['常玩', 'Most played', 'プレイ時間順', '자주 플레이', 'По времени', 'Temps de jeu', 'Meistgespielt'],
  '最近玩过': ['最近玩過', 'Recent', '最近遊んだ順', '최근 플레이', 'Недавние', 'Récents', 'Zuletzt'],
  '全部': ['全部', 'All', 'すべて', '전체', 'Все', 'Tous', 'Alle'],
  '# 款': ['# 款', 'Games: #', '# 本', '#개', 'Игр: #', 'Jeux : #', 'Spiele: #'],
  '暂无游戏': ['尚無遊戲', 'No games yet', 'ゲームはまだありません', '게임이 없습니다', 'Игр пока нет', 'Aucun jeu', 'Noch keine Spiele'],
  '游戏收藏': ['遊戲收藏', 'Game collection', 'ゲームコレクション', '게임 모음', 'Коллекция игр', 'Collection de jeux', 'Spielesammlung'],
  '我的歌单': ['我的歌單', 'My playlist', 'プレイリスト', '내 재생목록', 'Мой плейлист', 'Ma playlist', 'Meine Playlist'],
  '# 首': ['# 首', 'Tracks: #', '# 曲', '#곡', 'Треков: #', 'Titres : #', 'Titel: #'],
  '暂无歌曲': ['尚無歌曲', 'No tracks yet', '曲はまだありません', '곡이 없습니다', 'Треков пока нет', 'Aucun titre', 'Noch keine Titel'],
  '关闭唱片机械音效': ['關閉唱片機械音效', 'Turn off record sounds', 'レコード効果音をオフ', '레코드 효과음 끄기', 'Выключить звуки проигрывателя', 'Couper les bruitages', 'Plattengeräusche aus'],
  '开启唱片机械音效': ['開啟唱片機械音效', 'Turn on record sounds', 'レコード効果音をオン', '레코드 효과음 켜기', 'Включить звуки проигрывателя', 'Activer les bruitages', 'Plattengeräusche an'],
  '唱片机械音效': ['唱片機械音效', 'Record sounds', 'レコード効果音', '레코드 효과음', 'Звуки проигрывателя', 'Bruitages du disque', 'Plattengeräusche'],
  '音效': ['音效', 'Effects', '効果音', '효과음', 'Звуки', 'Effets', 'Effekte'],
  '全部歌曲': ['所有歌曲', 'All tracks', '全曲', '전체 곡', 'Все треки', 'Tous les titres', 'Alle Titel'],
  '上一首': ['上一首', 'Previous track', '前の曲', '이전 곡', 'Предыдущий трек', 'Titre précédent', 'Vorheriger Titel'],
  '下一首': ['下一首', 'Next track', '次の曲', '다음 곡', 'Следующий трек', 'Titre suivant', 'Nächster Titel'],
  '音频暂时无法播放': ['音訊暫時無法播放', 'Audio unavailable', '音声を再生できません', '오디오를 재생할 수 없습니다', 'Аудио недоступно', 'Audio indisponible', 'Audio nicht verfügbar'],
  '抽出唱片': ['抽出唱片', 'Take out record', 'レコードを取り出す', '레코드 꺼내기', 'Достать пластинку', 'Sortir le disque', 'Platte herausnehmen'],
  '收回唱片': ['收回唱片', 'Put record back', 'レコードを戻す', '레코드 넣기', 'Убрать пластинку', 'Ranger le disque', 'Platte zurücklegen'],
  '播放': ['播放', 'Play', '再生', '재생', 'Воспроизвести', 'Lire', 'Abspielen'],
  '播放进度': ['播放進度', 'Playback position', '再生位置', '재생 위치', 'Позиция воспроизведения', 'Position de lecture', 'Wiedergabeposition'],
  '暂停歌曲': ['暫停歌曲', 'Pause track', '曲を一時停止', '곡 일시 정지', 'Пауза', 'Mettre en pause', 'Titel pausieren'],
  '播放歌曲': ['播放歌曲', 'Play track', '曲を再生', '곡 재생', 'Включить трек', 'Lire le titre', 'Titel abspielen'],
  '暂停唱片': ['暫停唱片', 'Stop spinning', '回転を停止', '회전 멈추기', 'Остановить вращение', 'Arrêter le disque', 'Platte stoppen'],
  '旋转唱片': ['旋轉唱片', 'Spin record', '回転を開始', '회전 시작', 'Крутить пластинку', 'Faire tourner le disque', 'Platte drehen'],
  '专辑封面': ['專輯封面', 'Album covers', 'アルバムカバー', '앨범 표지', 'Обложки альбомов', 'Pochettes', 'Albumcover'],
  '文章与算法题解': ['文章與演算法題解', 'Posts & solutions', '記事と解説', '글과 알고리즘 풀이', 'Статьи и решения', 'Articles et solutions', 'Beiträge und Lösungen'],
  '博客分区': ['部落格分區', 'Blog sections', 'ブログの分類', '블로그 섹션', 'Разделы блога', 'Rubriques', 'Blogbereiche'],
  '文章': ['文章', 'Posts', '記事', '글', 'Статьи', 'Articles', 'Beiträge'],
  '题解': ['題解', 'Solutions', '解説', '풀이', 'Решения', 'Solutions', 'Lösungen'],
  '全部文章': ['所有文章', 'All posts', '記事一覧', '전체 글', 'Все статьи', 'Tous les articles', 'Alle Beiträge'],
  '全部题解': ['所有題解', 'All solutions', '解説一覧', '전체 풀이', 'Все решения', 'Toutes les solutions', 'Alle Lösungen'],
  '查看原题': ['查看原題', 'View problem', '問題を見る', '문제 보기', 'Условие', 'Voir l’énoncé', 'Zur Aufgabe'],
  '新标签页': ['新分頁', 'New tab', '新しいタブ', '새 탭', 'Новая вкладка', 'Nouvel onglet', 'Neuer Tab'],
  '同题解法': ['同題解法', 'Other solutions', '別解', '다른 풀이', 'Другие решения', 'Autres solutions', 'Weitere Lösungen'],
  '复制代码': ['複製程式碼', 'Copy code', 'コードをコピー', '코드 복사', 'Копировать код', 'Copier le code', 'Code kopieren'],
  '已选中代码': ['已選取程式碼', 'Code selected', 'コードを選択しました', '코드 선택됨', 'Код выделен', 'Code sélectionné', 'Code ausgewählt'],
  '# 篇': ['# 篇', '#', '# 件', '#개', '#', '#', '#'],
  '# 道题': ['# 道題', 'Problems: #', '# 問', '문제 #개', 'Задач: #', 'Problèmes : #', 'Aufgaben: #'],
  '# 篇题解': ['# 篇題解', 'Solutions: #', '解説 # 件', '풀이 #개', 'Решений: #', 'Solutions : #', 'Lösungen: #'],
  '暂无题解': ['尚無題解', 'No solutions yet', '解説はまだありません', '풀이가 없습니다', 'Пока нет решений', 'Aucune solution', 'Noch keine Lösungen'],
  '暂无文章': ['尚無文章', 'No posts yet', '記事はまだありません', '글이 없습니다', 'Пока нет статей', 'Aucun article', 'Noch keine Beiträge'],
  '搜平台、题号、题名或算法': ['搜尋平台、題號、題名或演算法', 'Platform, ID, title or algorithm', 'サイト・番号・問題名・手法', '플랫폼, 번호, 제목, 알고리즘', 'Платформа, номер, алгоритм', 'Plateforme, n°, titre ou algo', 'Plattform, Nr., Titel oder Algorithmus'],
  '搜索题解': ['搜尋題解', 'Search solutions', '解説を検索', '풀이 검색', 'Искать решения', 'Rechercher une solution', 'Lösungen suchen'],
  '清空搜索': ['清除搜尋', 'Clear search', '検索をクリア', '검색 지우기', 'Очистить поиск', 'Effacer', 'Suche löschen'],
  '没有找到相关题解，换个关键词试试。': ['找不到相關題解，請試試其他關鍵字。', 'No matches. Try another keyword.', '解説が見つかりません。別の語句でお試しください。', '검색 결과가 없습니다. 다른 검색어를 시도해 보세요.', 'Ничего не найдено. Попробуйте другой запрос.', 'Aucun résultat. Essayez un autre mot-clé.', 'Keine Treffer. Versuche einen anderen Suchbegriff.'],
  '题集': ['題庫', 'Problems', '問題集', '문제집', 'Задачи', 'Problèmes', 'Aufgaben'],
  '面试与数据结构': ['面試與資料結構', 'Interviews & data structures', '面接とデータ構造', '면접과 자료구조', 'Собеседования и структуры данных', 'Entretiens et structures de données', 'Interviews und Datenstrukturen'],
  '竞赛编程': ['競賽程式設計', 'Competitive programming', '競技プログラミング', '경쟁 프로그래밍', 'Спортивное программирование', 'Programmation compétitive', 'Programmierwettbewerbe'],
  '页面不存在': ['找不到頁面', 'Page not found', 'ページが見つかりません', '페이지를 찾을 수 없습니다', 'Страница не найдена', 'Page introuvable', 'Seite nicht gefunden'],
  '这页被风吹走了': ['這頁被風吹走了', 'This page blew away', '風でページが飛んでいきました', '페이지가 바람에 날아갔어요', 'Страницу унесло ветром', 'Cette page s’est envolée', 'Diese Seite ist vom Wind verweht'],
  '链接可能有误，或是页面已经搬家。': ['連結可能有誤，或是頁面已搬家。', 'The link may be wrong or the page may have moved.', 'リンクが間違っているか、ページが移動した可能性があります。', '링크가 잘못되었거나 페이지가 이동했습니다.', 'Проверьте ссылку. Возможно, страница переехала.', 'Le lien est incorrect ou la page a été déplacée.', 'Der Link ist falsch oder die Seite wurde verschoben.'],
  '放大查看': ['放大檢視', 'Enlarge', '拡大', '확대', 'Увеличить', 'Agrandir', 'Vergrößern'],
  '项目导航': ['專案導覽', 'Project navigation', 'プロジェクト内の移動', '프로젝트 탐색', 'Навигация по проекту', 'Navigation du projet', 'Projektnavigation'],
  '跳转至': ['跳至', 'Jump to', '移動先', '바로가기', 'Перейти к', 'Aller à', 'Gehe zu'],
  '回到顶部': ['回到頂端', 'Back to top', 'トップへ', '맨 위로', 'Наверх', 'Haut de page', 'Nach oben'],
  '词条示例': ['條目範例', 'Examples', '項目例', '문서 예시', 'Примеры', 'Exemples', 'Beispiele'],
  '校园商家': ['校園商家', 'Campus shops', '学内店舗', '교내 상점', 'Магазины', 'Commerces', 'Geschäfte'],
  '编辑与勘误': ['編輯與勘誤', 'Contribute', '編集と訂正', '편집과 수정', 'Правки', 'Contribuer', 'Mitwirken'],
  '常见问题': ['常見問題', 'FAQ', 'よくある質問', '자주 묻는 질문', 'Вопросы', 'FAQ', 'FAQ'],
}
const Language = createContext(null)
const preference = 'northwind.language'
const fallback = 'zh-Hans'

function initialLocale() {
  try {
    const saved = localStorage.getItem(preference)
    if (Object.hasOwn(locales, saved)) return saved
  } catch {}
  return fallback
}

export function LanguageProvider({ children }) {
  const [locale, setLocale] = useState(initialLocale)
  useLayoutEffect(() => {
    document.documentElement.lang = locale
    try { localStorage.setItem(preference, locale) } catch {}
  }, [locale])
  const value = useMemo(() => {
    const column = Object.keys(locales).indexOf(locale) - 1
    function t(key, count) {
      const message = messages[key]?.[column] ?? key
      return count == null ? message : message.replace('#', count)
    }
    return { locale, setLocale, t }
  }, [locale])
  return <Language.Provider value={value}>{children}</Language.Provider>
}

export function useT() {
  return useContext(Language).t
}

export function LanguagePicker({ onOpen }) {
  const { locale, setLocale, t } = useContext(Language)
  return (
    <label className="language-picker" title={t('语言') + ' · ' + locales[locale]}>
      <Languages aria-hidden="true" />
      <select aria-label={t('语言')} value={locale} onPointerDown={onOpen}
        onChange={e => setLocale(e.target.value)}>
        {Object.entries(locales).map(([code, label]) =>
          <option key={code} lang={code} value={code}>{label}</option>)}
      </select>
    </label>
  )
}
