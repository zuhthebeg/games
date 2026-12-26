// Traditional songs and nursery rhymes. Text only; no recordings.
import { shuffle } from '../lib/party/random.mjs'
const ko = `아리랑 아리랑 아라리요 아리랑 [고개]로 넘어간다|바다|하늘|마을
나를 버리고 가시는 님은 [십 리]도 못 가서 발병 난다|백 리|천 리|오 리
도라지 도라지 백도라지 심심산천에 [백도라지]|산도라지|청도라지|꽃도라지
새야 새야 [파랑새]야 녹두밭에 앉지 마라|노랑새|참새|작은 새
녹두꽃이 떨어지면 [청포 장수] 울고 간다|소금 장수|기름 장수|나무꾼
두껍아 두껍아 [헌 집] 줄게 새 집 다오|새 집|큰 집|돌집
달 달 무슨 달 [쟁반]같이 둥근 달|거울|수박|구슬
동대문을 열어라 [남대문]을 열어라|서대문|광화문|북대문
열두 시가 되면은 [문을 닫는다]|달이 떠오른다|춤을 춘다|다시 만난다
꼭꼭 숨어라 [머리카락] 보일라|발자국|그림자|옷자락
날 좀 보소 날 좀 보소 [날 좀 보소]|이리 오소|쉬어 가소|웃어 보소
풍년이 왔네 풍년이 왔네 [금수강산]에 풍년이 왔네|우리 마을|삼천리|앞마당
바람이 분다 바람이 분다 [연평바다]에 얼싸 돈바람 분다|동해바다|남해바다|서해바다
쾌지나 [칭칭] 나네|빙빙|둥둥|싱싱`
const en = `Twinkle, twinkle, little [star]|moon|cloud|sun
Row, row, row your [boat]|ship|raft|canoe
Mary had a little [lamb]|dog|calf|cat
London Bridge is falling [down]|apart|over|slowly
Old MacDonald had a [farm]|ranch|barn|horse
Humpty Dumpty sat on a [wall]|hill|gate|chair
Baa, baa, black sheep, have you any [wool]?|milk|hay|bread
Hickory dickory dock, the mouse ran up the [clock]|wall|rock|block
Jack and Jill went up the [hill]|tree|road|stairs
Ring around the rosy, a pocket full of [posies]|roses|daisies|pennies`
const tw = `兩隻老虎，兩隻老虎，[跑得快]|飛得高|跳得遠|游得快
一隻沒有耳朵，一隻沒有[尾巴]|眼睛|鼻子|爪子
一閃一閃亮晶晶，滿天都是[小星星]|小精靈|小眼睛|小燈籠
月光光，照[地堂]|高牆|門窗|池塘
白日依山盡，黃河入[海]流|江|湖|天
床前明月光，疑是地上[霜]|雪|花|沙
春眠不覺曉，處處聞啼[鳥]|蟬|雞|蛙
鵝，鵝，鵝，曲項向[天]歌|海|山|風`
export function folk(lang) {
  return shuffle((lang==='en'?en:lang==='zh-TW'?tw:ko).split('\n')).slice(0,5).join('\n')
}
