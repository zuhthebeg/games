const strings = {
  ko: ['관전 링크 만들기','관전 공유','링크 복사','관전 종료','닫기','연결 중…','링크를 복사했어요','공유 연결이 끊겼어요. 다시 연결 중…','관전이 종료됐어요','플레이 대기 중','실시간 관전','퍼펙트','게임 오버','전체 화면','이 링크를 받은 사람만 관전할 수 있어요. 최대 30분.','관전 연결을 만들지 못했어요','링크를 직접 복사해 주세요','공유는 중지했어요. 연결이 없으면 링크는 잠시 후 만료돼요.'],
  en: ['Create watch link','Spectate','Copy link','Stop sharing','Close','Connecting…','Link copied','Connection lost. Reconnecting…','Spectating has ended','Waiting for play','Live spectating','Perfect','Game over','Fullscreen','Anyone with this link can watch for up to 30 minutes.','Could not start sharing','Copy the link manually','Sharing stopped. If offline, the link will expire shortly.'],
  ja: ['観戦リンクを作成','観戦共有','リンクをコピー','共有を停止','閉じる','接続中…','リンクをコピーしました','接続が切れました。再接続中…','観戦は終了しました','プレイを待っています','ライブ観戦','パーフェクト','ゲームオーバー','全画面','リンクを受け取った人は最長30分観戦できます。','共有を開始できませんでした','リンクを手動でコピーしてください','共有を停止しました。オフライン時はまもなく期限切れになります。'],
  'zh-TW': ['建立觀戰連結','觀戰分享','複製連結','停止分享','關閉','連線中…','已複製連結','連線中斷。重新連線中…','觀戰已結束','等待開始','即時觀戰','完美','遊戲結束','全螢幕','收到連結的人可觀戰，最長 30 分鐘。','無法開始分享','請手動複製連結','已停止分享。若離線，連結即將失效。'],
  es: ['Crear enlace para ver','Compartir partida','Copiar enlace','Dejar de compartir','Cerrar','Conectando…','Enlace copiado','Conexión perdida. Reconectando…','La retransmisión ha terminado','Esperando la partida','En directo','Perfecto','Fin de la partida','Pantalla completa','Cualquiera con el enlace puede mirar durante 30 minutos como máximo.','No se pudo compartir','Copia el enlace manualmente','Se dejó de compartir. Sin conexión, el enlace caducará pronto.'],
  pt: ['Criar link para assistir','Compartilhar partida','Copiar link','Parar de compartilhar','Fechar','Conectando…','Link copiado','Conexão perdida. Reconectando…','A transmissão terminou','Aguardando a partida','Ao vivo','Perfeito','Fim de jogo','Tela cheia','Quem tiver o link pode assistir por até 30 minutos.','Não foi possível compartilhar','Copie o link manualmente','Compartilhamento interrompido. Sem conexão, o link expirará em breve.'],
  id: ['Buat tautan penonton','Bagikan tontonan','Salin tautan','Berhenti berbagi','Tutup','Menghubungkan…','Tautan disalin','Koneksi terputus. Menghubungkan ulang…','Siaran telah berakhir','Menunggu permainan','Tontonan langsung','Sempurna','Permainan selesai','Layar penuh','Siapa pun yang punya tautan dapat menonton hingga 30 menit.','Tidak dapat mulai berbagi','Salin tautan secara manual','Berbagi dihentikan. Jika luring, tautan akan segera kedaluwarsa.']
};
export const languages = Object.keys(strings);
export function copyFor(lang) {
  return Object.fromEntries('create share copy stop close joining copied retry ended waiting live perfect over full hint failed manual stoppedOffline'.split(' ')
    .map((name, i) => [name, (strings[lang] || strings.en)[i]]));
}
