import {phaseOneNewDetails,phaseOnePending,enrichPhaseOneDetails} from './phaseOneCatalog.js';
import {additionalDetails,pendingDetails} from './additionalDetails.js';
import {isAnniversaryGame} from './photoReference.js';
import {expansionDetails} from './expansionDetails.js';
// Reference catalog: separate from editable personal collection data.
// Sources are publisher materials where available; rules are original Korean summaries.
const info=(players,age,duration,rules,sources,note='')=>({players,age,duration,rules,sources,note});
const src=(label,url)=>({label,url});
export const gameDetails={
 azul:info('2~4명','8세 이상','30~45분',[
 '공용 타일 진열대 한 곳에서 같은 색 타일을 모두 가져옵니다.',
 '가져온 타일을 개인판의 한 패턴 줄에 넣고, 넘치는 타일은 바닥 줄에 놓습니다.',
 '라운드가 끝나면 완성된 줄의 타일을 벽에 옮겨 점수를 얻습니다. 가로 한 줄이 완성되면 그 라운드 후 종료하며 최종 점수가 가장 높은 사람이 이깁니다.'
 ],[src('Asmodee / Next Move','https://store.asmodee.com/products/azul')]),
 splendor:info('2~4명','10세 이상','30~45분',[
 '차례마다 보석 토큰을 가져오거나, 개발 카드를 구매하거나, 카드를 예약합니다.',
 '구매한 카드의 보너스로 다음 카드의 비용을 줄이고 귀족의 방문 조건을 맞춥니다.',
 '누군가 명성 15점 이상을 달성하면 현재 라운드를 마친 뒤 가장 높은 점수를 얻은 사람이 이깁니다.'
 ],[src('Asmodee / Space Cowboys','https://www.asmodee.co.uk/products/asmscspl01us24a-splendor'),src('BoardGameGeek 기본판','https://boardgamegeek.com/boardgame/148228/')]),
 carcassonne:info('2~5명','7세 이상','30~45분',[
 '지형 타일을 하나 뽑아 길과 도시 등의 그림이 이어지도록 기존 타일에 붙입니다.',
 '필요하면 새로 놓은 타일에 자기 미플을 놓습니다. 이미 다른 미플이 있는 연결된 지형에는 놓을 수 없습니다.',
 '길·도시·수도원 등을 완성할 때 점수를 받고, 타일이 모두 소진되면 남은 점수를 계산합니다.'
 ],[src('Z-Man Games','https://www.zmangames.com/game/carcassonne/')]),
 'thats-life':info('2~6명','8세 이상','약 30분',[
 '주사위를 굴려 자기 말 하나를 나온 수만큼 이동합니다.',
 '이동 전 타일을 마지막으로 떠났다면 그 타일을 가져옵니다. 좋은 타일과 행운 타일을 모으고 감점 타일을 피하세요.',
 '모든 말이 도착하면 행운 타일로 감점 타일을 양수 점수로 바꾸고 합계가 가장 높은 사람이 이깁니다.'
 ],[src('Ravensburger 영문 룰북','https://www.ravensburger.de/spielanleitungen/ecm/Spielanleitungen/Thats_Life_Verflixxt_GB.pdf'),src('BoardGameGeek','https://boardgamegeek.com/boardgame/17240')]),
 innovation:info('1~5명','14세 이상','1인당 약 40분',[
 '종족을 선택하고 지형을 변형해 건물을 짓거나 기존 건물을 발전시킵니다.',
 '자원, 마력, 책을 활용해 학문을 발전시키고 혁신 및 도시 건설을 계획합니다.',
 '6라운드 동안 라운드별 점수와 최종 목표를 달성하여 승점을 가장 많이 얻습니다.'
 ],[src('Feuerland Spiele','https://www.feuerland-spiele.de/en/games/age-of-innovation/')]),
 odin:info('1~4명','14세 이상','1인당 약 30분',[
 '바이킹 일꾼을 행동 칸에 보내 사냥·무역·제작·항해 등으로 물품을 획득합니다.',
 '획득한 물품 타일을 개인 영지와 탐험 보드의 규칙에 맞게 놓아 빈칸을 줄이고 수입을 늘립니다.',
 '라운드마다 연회에 필요한 음식을 마련하고, 마지막 라운드 후 감점까지 계산해 가장 높은 점수를 얻습니다.'
 ],[src('Feuerland Spiele','https://www.feuerland-spiele.de/en/games/ein-fest-fuer-odin/')]),
 agricola:info('1~5명','12세 이상','1인당 약 30분',[
 '가족 구성원을 한 명씩 행동 칸에 보내 자원을 모으고 밭을 일구며 가축을 기릅니다.',
 '집을 확장하고 가족을 늘려 생산력을 높이며, 수확 때마다 가족에게 음식을 공급합니다.',
 '14라운드 후 농장·가축·작물·가족 등 점수를 합산해 가장 높은 사람이 이깁니다.'
 ],[src('Lookout Spiele 2007년 기본판','https://www.lookout-spiele.de/en/games/agricola.html')],'사진 속 클래식판 기준입니다. 개정판은 인원이 다를 수 있습니다.'),
 'gravity-maze':info('1명','8세 이상','문제별 상이',[
 '도전 카드 한 장을 골라 카드의 그림대로 시작 탑과 목표 탑을 배치합니다.',
 '카드에서 지정한 추가 탑을 이용해 구슬이 지나갈 경로를 설계합니다.',
 '시작점에서 구슬을 떨어뜨려 목표 지점에 무사히 도달하면 문제를 해결한 것입니다.'
 ],[src('ThinkFun / Ravensburger','https://www.ravensburger.us/en-US/pdp/76433')]),
 architecto:info('1명','7세 이상','문제별 상이',[
 '문제 책자에서 도전할 입체 구조 그림을 고릅니다.',
 '지정된 입체 블록을 사용해 그림과 같은 모양을 조립합니다.',
 '정확한 입체 구조를 만들면 다음 난이도의 문제에 도전합니다.'
 ],[src('FoxMind','https://foxmind.com/product/architecto/')]),
 quoridor:info('2~4명','8세 이상','약 15분',[
 '차례에는 자신의 말을 한 칸 이동시키거나 벽 하나를 설치합니다.',
 '벽으로 상대의 이동 경로를 방해하되 모든 플레이어가 목표에 도달할 길은 남겨야 합니다.',
 '자신의 말을 반대편 가장자리에 먼저 도착시키면 승리합니다.'
 ],[src('Gigamic','https://en.gigamic.com/modern-classics/107-quoridor.html')]),
 dobble:info('2~8명','6세 이상','약 15분',[
 '두 카드에는 크기가 다를 수 있지만 공통 그림이 반드시 하나 있습니다.',
 '공통 그림을 누구보다 빨리 찾아 이름을 외칩니다.',
 '선택한 미니게임 규칙에 따라 카드를 가져오거나 넘기고 그 미니게임의 조건을 먼저 달성하면 이깁니다.'
 ],[src('Asmodee Access+','https://www.asmodeeaccess.com/game/dobble/')]),
 'halli-galli':info('2~6명','6세 이상','약 15분',[
 '각자 앞에 카드를 차례대로 한 장씩 공개합니다.',
 '공개된 카드들에 같은 종류의 과일이 정확히 5개 보이면 즉시 종을 누릅니다.',
 '정확하게 누른 플레이어가 공개된 카드를 가져갑니다. 잘못 누르면 벌칙을 받고, 가장 많은 카드를 확보하는 것이 목표입니다.'
 ],[src('AMIGO 공식 룰북','https://blog.amigo-spiele.de/content/ap/rule/01700-MLV-AmigoRule.pdf')]),
 tweegles:info('2~5명','6세 이상','약 15분',[
 '여러 결과 카드들을 펼쳐 놓고 외계인과 위험 요소가 그려진 카드를 한 장 공개합니다.',
 '공개 카드에 해당하는 외계인의 변화된 모습을 찾아 올바른 동작으로 결과 카드를 지목합니다.',
 '가장 빠르고 정확하게 찾은 사람이 공개 카드를 얻고, 가장 많은 카드를 모은 사람이 승리합니다.'
 ],[src('Ludoku 게임 정보','https://www.ludoku.com/en/board-games/tweegles-nfrt/'),src('Tana dei Goblin','https://www.goblins.net/giochi/tweegles-11756')],'공식 판본의 설명서를 확보하지 못해 공개 게임 설명을 참고했습니다.'),
 dixit:info('3~6명','8세 이상','약 30분',[
 '이야기꾼이 자기 그림 카드 한 장을 고르고 짧은 힌트를 말합니다.',
 '다른 사람도 힌트에 어울리는 카드를 제출합니다. 모두 섞어 공개한 뒤 이야기꾼의 카드를 추측합니다.',
 '일부만 정답을 맞히면 이야기꾼과 정답자가 점수를 얻습니다. 최종 점수가 가장 높은 사람이 승리합니다.'
 ],[src('Libellud','https://www.libellud.com/game/dixit/')],'기존 6인용 판본 기준이며 공식 사이트의 최신판은 최대 8인입니다.'),
 telestrations:info('4~8명','12세 이상','약 30분',[
 '각자 제시어를 받고 스케치북에 그 내용을 그림으로 표현합니다.',
 '스케치북을 옆 사람에게 넘겨 그림을 보고 단어를 추측하고, 다음 사람이 다시 그 단어를 그립니다.',
 '스케치북이 처음 주인에게 돌아오면 최초 제시어와 마지막 내용을 비교하며 웃음을 즐깁니다.'
 ],[src('BoardGameGeek 2009년 기본판','https://boardgamegeek.com/boardgame/46213'),src('The Op Games','https://theop.games/blogs/theop/telestrationsisbackandbetterthanever')]),
 portrayal:info('3명 이상','12세 이상','약 45분',[
 '한 명은 그림 카드를 다른 사람에게 보이지 않게 보고 말로만 설명합니다.',
 '나머지 사람은 설명을 듣고 제한 시간 동안 그림을 그립니다.',
 '그림의 세부 채점 기준을 공개한 뒤 점수를 매기고 역할을 바꾸며 가장 높은 점수를 겨룹니다.'
 ],[src('Portrayal 영문 룰북','https://www.themindcafe.sg/wp-content/uploads/2018/04/Portrayal.pdf'),src('BoardGameGeek / Duplik','https://boardgamegeek.com/boardgame/22348/duplik')],'시간은 같은 게임의 Duplik 정보 기준입니다.'),
 hanabi:info('2~5명','8세 이상','약 30분',[
 '자기 손의 카드는 보지 않고 다른 플레이어의 카드만 볼 수 있게 들고 진행합니다.',
 '차례에는 색이나 숫자에 관한 힌트를 주거나, 카드를 내거나, 카드를 버려 힌트 토큰을 회복합니다.',
 '함께 각 색의 불꽃 카드를 1부터 5까지 순서대로 완성하며 가능한 높은 협동 점수를 얻습니다.'
 ],[src('R&R Games 공식 룰북','https://www.rnrgames.com/Content/RRGames/images/ProductRules/hanabiRules.PDF')],'진행 시간은 일반적인 플레이의 참고값입니다.'),
 'penguin-party':info('2~6명','8세 이상','약 30분',[
 '차례마다 손에 있는 펭귄 카드를 피라미드의 맨 아래 줄 양끝 또는 위쪽 빈칸에 놓습니다.',
 '위층에 놓는 카드는 바로 아래 두 카드 중 적어도 한 장과 색깔이 같아야 합니다.',
 '놓을 수 없는 카드 수만큼 벌점 토큰을 받습니다. 여러 라운드 후 벌점이 가장 적은 사람이 이깁니다.'
 ],[src('25th Century Games','https://25thcenturygames.com/products/penguin-party')],'재출시판 공개 규칙을 참고했습니다.'),
 bonanza:info('3~5명','10세 이상','약 45분',[
 '손에 든 콩 카드의 순서를 바꾸지 말고 차례가 오면 맨 앞의 콩을 밭에 심습니다.',
 '공개한 콩 카드를 다른 플레이어와 교환하거나 선물해 원하는 콩을 모아 심습니다.',
 '같은 종류의 콩을 수확하여 콩 돈으로 바꾸고 게임이 끝났을 때 가장 많은 돈을 모은 사람이 이깁니다.'
 ],[src('AMIGO 영문 룰북','https://blog.amigo-spiele.de/content/ap/rule/01661-GB-AmigoRule.pdf')],'AMIGO 기본판 기준입니다. 일부 해외판의 인원은 다릅니다.'),
 alacarte:info('2~4명','8세 이상','약 30분',[
 '요리 카드를 골라 팬에 올리고 자기 차례에 불을 조절하거나 조미료를 넣습니다.',
 '레시피에 맞는 온도와 조미료를 맞춰 요리를 완성합니다. 음식이 타거나 과하게 간이 되면 실패합니다.',
 '요리 5개 완성 등 종료 조건을 충족하면 규칙에 따라 점수를 계산합니다. 별 3개를 얻으면 즉시 승리합니다.'
 ],[src('HeidelBÄR Games','https://error.heidelbaer.de/en/heidelbaer-games-en/a-la-carte/'),src('공식 영문 룰북','https://ylskxrt.heidelbaer.de/out/media/A_La_Carte_Rules-web.pdf')]),
 "layers":info("1~4명","8세 이상","약 30분",["미션 카드의 색과 도형 배열을 확인합니다.","지정된 레이어를 회전하거나 뒤집어 겹쳐 그림과 같은 모양을 만듭니다.","6라운드 동안 완성 속도에 따라 점수를 얻고 가장 높은 점수를 겨룹니다."],[src("영문 룰북","https://cdn.1j1ju.com/medias/46/2d/d7-layers-rulebook.pdf#page=2"),src("BoardGameGeek","https://boardgamegeek.com/boardgame/242616/layers")]),
 "indigo":info("2~4명","8세 이상","약 30분",["육각 타일을 놓아 보석이 이동할 길을 만듭니다.","길이 연결되면 보석을 따라 움직여 출구에 도달하게 합니다.","자신이 소유한 출구에 들어온 보석의 가치를 합산해 승자를 정합니다."],[src("게임 정보 / 규칙 출처","https://spotlightongames.com/rules/indigo.html"),src("추가 참고 자료","https://www.mobius-games.co.jp/Ravensburger/Indigo.html")],""),
 "master-labyrinth":info("2~4명","10세 이상","약 45분",["미로 판에 남은 타일을 밀어 넣어 길을 바꿉니다.","연결된 통로를 이동하며 보물을 찾습니다.","용과 수호자 등 특수 규칙을 활용해 보물을 모아 승점을 겨룹니다."],[src("게임 정보 / 규칙 출처","https://boardgamegeek.com/boardgame/33071"),src("추가 참고 자료","https://www.greatboardgames.ca/games/master-labyrinth")],"2007년 용 테마판 참고."),
 "ramses":info("2~5명","8세 이상","약 30분",["찾아야 할 보물 카드를 공개합니다.","빈 공간으로 피라미드를 밀어 숨겨진 보물을 찾습니다.","보물의 위치를 기억하며 카드를 획득하고 최다 획득자를 겨룹니다."],[src("게임 정보 / 규칙 출처","https://www.ravensburger.org/spielanleitungen/ecm/Spielanleitungen/Ramses.pdf?ossl=pds_text_Spielanleitung#page=1"),src("추가 참고 자료","https://boardgamegeek.com/boardgame/2629")],"1997년 기본판 기준."),
 "mahe":info("2~7명","8세 이상","약 30분",["주사위를 하나씩 최대 세 개까지 굴릴 수 있습니다.","합계가 7 이하이면 주사위 수를 곱한 만큼 이동하고 7을 넘으면 실패합니다.","섬을 돌아 알 카드를 모으며 최종 점수가 가장 높은 사람이 이깁니다."],[src("게임 정보 / 규칙 출처","https://www.asianboardgamesfestival.com/product-page/mahe"),src("추가 참고 자료","https://www.burleygames.com/product-page/mah%C3%A9")],""),
 "modern-art":info("3~5명","14세 이상","약 60분",["손의 그림 카드를 공개해 카드에 지정된 방식으로 경매합니다.","라운드에서 인기 있는 화가의 그림 가치가 상승하고 구매작을 판매합니다.","네 라운드 동안 얻은 현금을 합산해 가장 부유한 사람이 이깁니다."],[src("게임 정보 / 규칙 출처","https://www.cmon.com/products/modern-art/"),src("추가 참고 자료","https://boardgamegeek.com/boardgame/118/modern-art")],"연령은 CMON 참고판 기준."),
 "piece-o-cake":info("2~5명","8세 이상","약 20분",["한 사람이 케이크 조각들을 이어진 여러 몫으로 나눕니다.","다른 사람부터 몫을 고르고 나눈 사람이 마지막 몫을 받습니다.","조각을 먹어 점수를 얻거나 보관해 종류별 다수 보너스를 노립니다."],[src("게임 정보 / 규칙 출처","https://boardgamegeek.com/boardgame/37371"),src("추가 참고 자료","https://boardgamegeek.com/thing/37371")],""),
 "ringlding":info("2~6명","4세 이상","약 10분",["카드를 펼쳐 고무링의 색과 손가락 위치를 확인합니다.","카드와 똑같이 손가락에 링을 끼운 후 종을 칩니다.","정확한 배치를 먼저 완성한 사람이 카드를 얻고 목표 장수에 도달하면 이깁니다."],[src("게임 정보 / 규칙 출처","https://www.crayonhouse.co.jp/shop/g/g2523650003132/"),src("추가 참고 자료","https://blog.amigo-spiele.de/wp-content/uploads/2022/05/RingLDing-Rules_UKR.pdf#page=1")],""),
 "gelato":info("2~4명","6세 이상","약 15분",["주문 카드를 펼쳐 콘과 아이스크림 색의 배치를 확인합니다.","손으로 아이스크림을 직접 만지지 않고 콘 사이에서 옮깁니다.","카드와 같은 모양을 가장 먼저 완성해 카드를 얻고 다섯 장을 먼저 모으면 이깁니다."],[src("게임 정보 / 규칙 출처","https://www.blueorangegames.com/games/go-go-gelato"),src("추가 참고 자료","https://blueorangegames.com/webroot/img/games/rules/93e0824bdec56d3cad78bf7be244055e-GoGoGelato-rules.pdf#page=1")],""),
 "qwirkle":info("2~4명","6세 이상","약 45분",["같은 색 또는 같은 모양의 타일을 줄로 이어 놓습니다.","한 줄에서 같은 조합은 중복될 수 없고 여섯 개를 완성하면 추가 점수를 받습니다.","타일을 놓아 점수를 모으고 마지막 타일 소진 시 최다 점수자가 승리합니다."],[src("게임 정보 / 규칙 출처","https://www.funexpress.com/mindware-qwirkle-32016.html"),src("추가 참고 자료","https://www.mindware.orientaltrading.com/pdf/instructions/52132.pdf#page=1")],""),
 "alhambra":info("2~6명","8세 이상","45~60분",["화폐를 가져오거나 해당 화폐로 건물 타일을 구매합니다.","건물과 성벽의 연결 조건을 지켜 자신의 궁전을 확장합니다.","세 차례 점수 계산에서 건물 종류별 다수와 긴 성벽으로 승점을 얻습니다."],[src("게임 정보 / 규칙 출처","https://www.youtube.com/watch?v=BzrdalAmzRE"),src("추가 참고 자료","https://www.deutscherspielepreis.de/spiel/alhambra/")],""),
 "catan":info("3~4명","10세 이상","60~90분",["주사위를 굴려 해당 지형에 인접한 정착지의 자원을 생산합니다.","교환과 건설로 도로·정착지·도시를 늘리고 개발 카드를 활용합니다.","자신의 차례에 승점 10점에 먼저 도달하면 이깁니다."],[src("게임 정보 / 규칙 출처","https://fgbradleys.com/wp-content/uploads/rules/SettlersOfCatan.pdf#page=14"),src("추가 참고 자료","https://2fwww.buffalolib.org/sites/default/files/gaming-unplugged/inst/65%20Settlers%20of%20Catan%20Instructions-Recommend%20ProfEasy%20Link.pdf#page=16")],""),
 "gobblet":info("2명","5세 이상","2~5분",["자신의 말을 빈 칸에 놓거나 더 작은 말을 덮습니다.","이미 놓은 자신의 말을 이동할 수도 있으므로 아래에 숨은 말을 기억합니다.","가로·세로·대각선 중 하나에 자신의 말 세 개를 연결하면 승리합니다."],[src("게임 정보 / 규칙 출처","https://www.blueorangegames.com/games/gobbletgobblers"),src("추가 참고 자료","https://blueorangegames.com/webroot/public/BO_US_Catalogue_2026-All.pdf#page=43")],""),
 "dekalko":info("3~6명","8세 이상","약 30분",["사진 카드를 슬리브에 넣고 윤곽을 따라 그립니다.","빠르게 그린 뒤 차례대로 그림을 공개하고 다른 사람이 무엇인지 맞힙니다.","그리기 속도와 정답 여부에 따라 점수를 받아 최다 점수자가 승리합니다."],[src("게임 정보 / 규칙 출처","https://happybaobabfiles.s3.ap-northeast-2.amazonaws.com/Rules_ENG/DEKALKO_EN_rules_web.pdf#page=1"),src("추가 참고 자료","https://happybaobabfiles.s3.ap-northeast-2.amazonaws.com/Rules_ENG/DEKALKO_EN_rules_web.pdf#page=2")],""),
 "marrakech":info("2~4명","8세 이상","약 20분",["상인 아삼의 방향을 정한 뒤 주사위를 굴려 이동합니다.","다른 사람 양탄자에 멈추면 연결된 면적만큼 돈을 지불하고 자신의 양탄자를 놓습니다.","양탄자를 모두 놓으면 보이는 면적과 돈을 합산합니다."],[src("게임 정보 / 규칙 출처","https://en.gigamic.com/games-for-family/87-marrakech.html"),src("추가 참고 자료","https://www.hachetteboardgames.com/products/marrakech")],""),
 "beaker":info("2~4명","8세 이상","약 15분",["도전 카드의 분자 배치를 확인합니다.","막대와 회전판을 조작해 비커 안의 구슬을 이동합니다.","가장 먼저 카드와 같은 배치를 완성해 카드를 모읍니다."],[src("게임 정보 / 규칙 출처","https://blueorangegames.com/games/dr-beaker"),src("추가 참고 자료","https://fragames.com/en/game/dr-beaker/")],""),
 "blokus":info("2~4명","7세 이상","약 30분",["첫 조각은 자기 모서리에서 시작합니다.","같은 색 조각끼리 모서리로만 닿도록 이어 놓고 변으로 맞닿지 않게 합니다.","더 놓을 수 없으면 남은 조각의 칸 수가 적은 사람이 유리합니다."],[src("게임 정보 / 규칙 출처","https://shop.mattel.com/products/blokus-game-bjv44?bvstate=pg%3A2%2Fct%3Ar&ps-sku=BJV44"),src("추가 참고 자료","https://service.mattel.com/us/productPopup.aspx?prodno=X3128&siteid=27")],""),
 "wonders":info("2~7명","10세 이상","약 30분",["시대별 카드 중 하나를 고른 뒤 나머지를 옆 사람에게 전달합니다.","자원 비용을 지불해 건물을 건설하거나 불가사의를 발전시킵니다.","세 시대 후 군사·과학·상업·건물 등의 점수를 합산합니다."],[src("게임 정보 / 규칙 출처","https://www.rprod.com/en/press/7-wonders"),src("추가 참고 자료","https://www.vpcincy.com/visit/play/7-wonders-2010")],"2010년 기본판 기준. 2인 규칙은 별도."),
 "ticket-europe":info("2~5명","8세 이상","30~60분",["기차 카드를 모으거나 목적지 티켓을 뽑습니다.","같은 색 카드로 노선을 점유하고 터널·페리·역의 특수 규칙을 활용합니다.","완성 티켓과 철도 점수를 더하고 미완성 티켓은 감점합니다."],[src("게임 정보 / 규칙 출처","https://www.daysofwonder.com/game/ticket-to-ride-europe/"),src("추가 참고 자료","https://www.daysofwonder.com/game/ticket-to-ride-europe/?trk=article-ssr-frontend-pulse_little-text-block")],""),
 "niagara":info("3~5명","8세 이상","30~45분",["노 카드로 카누를 이동시켜 강가의 보석을 싣습니다.","강물은 계속 폭포 방향으로 흐르며 다른 카누의 보석을 훔칠 수도 있습니다.","보석을 안전하게 육지로 옮겨 정해진 승리 조합을 먼저 모읍니다."],[src("게임 정보 / 규칙 출처","https://www.zoch-verlag.com/zoch_en/categories/family-games/niagara-601124900-en.html?wse=1"),src("추가 참고 자료","https://boardgamegeek.com/boardgame/13308/niagara")],""),
 'terraforming-mars':info('1~5명','12세 이상','90~120분',['기업을 선택하고 자원을 생산하며 프로젝트 카드를 사용합니다.','온도·산소·해양을 높이고 도시·녹지와 다양한 프로젝트를 건설합니다.','세 행성 지표가 목표에 도달하면 승점을 합산합니다.'],[src('FryxGames 공식 기본판','https://fryxgames.se/product/terraforming-mars/')],'기본판 기준, 1인 플레이는 별도 목표를 사용합니다.'),
 streams:info('1~200명','8세 이상','약 10분',['숫자 타일을 하나씩 뽑고 모든 사람이 자기 기록지의 빈칸 하나를 골라 적습니다.','숫자가 작아지지 않는 연속 구간이 길수록 점수가 높습니다.','20칸을 모두 채우면 구간별 점수를 합산해 가장 높은 점수를 겨룹니다.'],[src('BoardGameGeek 2012판 소개','https://boardgamegeek.com/blog/1/blogpost/11438/new-game-round-up-catching-streams-of-numbers-movi')],'인원·연령·시간은 소장판 상자 표기 기준입니다. 참고 제품 사진은 다른 판본일 수 있습니다.'),
 haenyeo:info('2~5명','9세 이상','약 30분',['잠수 카드를 비공개로 선택해 해녀의 잠수 깊이를 정합니다.','해녀와 해양 생물의 연결을 유지하며 해산물을 채취하고 바다 쓰레기를 수거합니다.','8라운드 동안 얻은 자원과 점수를 계산해 승자를 정합니다.'],[src('Happy Baobab 영문 룰북','https://happybaobabfiles.s3.ap-northeast-2.amazonaws.com/Rules_ENG/2026/Haenyeo_rules_EN-combined_web.pdf'),src('BoardGameGeek','https://boardgamegeek.com/boardgame/468868/haenyeo-sea-divers-of-jeju')],'소장 상자 표기는 9세 이상이며, 공개 룰북은 8세 이상으로 표기합니다.'),
 metro:info('2~6명','8세 이상','약 30분',['철로 타일을 놓아 자신의 열차가 달릴 노선을 연결합니다.','노선이 다른 역에 닿으면 지나간 타일 수에 따라 점수를 얻습니다. 중앙역에 연결하면 점수가 두 배가 됩니다.','모든 노선의 점수를 합하여 가장 높은 점수의 플레이어가 이깁니다.'],[src('BoardGameGeek 기본판','https://boardgamegeek.com/boardgame/559'),src('제품 및 규칙 소개','https://www.dungeondice.it/4234-metro.html')],'Dirk Henn의 기본 게임 기준, 소장판과 참고 이미지 판본은 다를 수 있습니다.'),
"make-break":{"players": "2~4명", "age": "8세 이상", "duration": "약 30분", "rules": ["주사위로 제한 시간을 정하고 건축 카드를 공개합니다.", "블록을 이용해 카드의 구조를 빠르게 완성합니다.", "완성한 카드 점수를 합산해 최고 점수를 겨룹니다."], "sources": [{"label": "26344 anl 1325394.indd", "url": "https://www.ravensburger.org/spielanleitungen/ecm/Spielanleitungen/26344%20anl%201325394.pdf#page=14"}, {"label": "Make 'n' Break", "url": "https://boardgamegeek.com/boardgame/10206"}], "note": "참고판 기준."},
"equilibrio":{"players": "1명", "age": "5세 이상", "duration": "시간 제한 없음", "rules": ["도전 과제 책에서 구조를 고릅니다.", "블록을 쌓아 균형을 맞추고 그림과 같은 구조를 만듭니다.", "쉬운 과제부터 높은 단계까지 차례로 도전합니다."], "sources": [{"label": "Equilibrio | FoxMind", "url": "https://foxmind.com/product/equilibrio/"}], "note": "1인 퍼즐이며 시간 제한은 없습니다."},
"kushi":{"players": "2~4명", "age": "6세 이상", "duration": "약 20분", "rules": ["주문 카드 한 장을 공개합니다.", "재료 블록과 천을 주문 순서대로 꼬치에 끼웁니다.", "정확하게 완성한 카드를 모아 목표 점수에 먼저 도달합니다."], "sources": [{"label": "꼬치의 달인 - 보드게임 찾기 | 레드버튼", "url": "https://redbutton.co.kr/boardgame/428"}, {"label": "Mandoo Games 유통 정보", "url": "https://www.ludoboardgames.com/our-publisher-partners/mandoo-games/kushi-express"}], "note": "Mandoo 기본판 참고. 판본에 따라 인원과 시간이 다를 수 있습니다."},
"sagrada":{"players": "1~4명", "age": "10세 이상", "duration": "30~45분", "rules": ["공용 주사위 중 원하는 색과 숫자를 선택합니다.", "창문의 색·숫자 조건을 지켜 주사위를 배치합니다.", "10라운드 후 목표 카드와 배치 점수를 합산합니다."], "sources": [{"label": "Sagrada – Floodgate Games", "url": "https://floodgate.games/products/sagrada"}, {"label": "Floodgate 공식 룰북", "url": "https://media.floodgate.games/rule-books/Sagrada-Rule-Book.pdf"}], "note": "기본판 기준."},
"ticket-ride":{"players": "2~5명", "age": "8세 이상", "duration": "30~60분", "rules": ["기차 카드를 모아 같은 색 세트를 완성합니다.", "세트를 내고 북미 도시 사이의 철도를 점유합니다.", "노선 및 목적지 티켓 점수를 계산해 승자를 정합니다."], "sources": [{"label": "Ticket to Ride - Days of Wonder: Play different.™", "url": "https://www.daysofwonder.com/game/ticket-to-ride/"}], "note": "참고판 기준."},
"great-western":{"players": "2~4명", "age": "12세 이상", "duration": "75~150분", "rules": ["목장을 출발해 경로를 따라 이동하며 건물의 행동을 수행합니다.", "소 카드를 개선하고 일꾼·건물·철도를 활용합니다.", "캔자스시티에 소를 배달하고 종료 후 승점을 합산합니다."], "sources": [{"label": "Great Western Trail", "url": "https://boardgamegeek.com/boardgame/193738/great-western-trail"}], "note": "참고판 기준."},
"dominion":{"players": "2~4명", "age": "13세 이상", "duration": "약 30분", "rules": ["모두 같은 초기 덱으로 시작합니다.", "행동 카드를 사용하고 재화로 새 카드를 구입해 덱을 강화합니다.", "종료 조건에 도달하면 보유한 승점 카드의 점수를 합산합니다."], "sources": [{"label": "Dominion 1st Edition - Rio Grande Games : Rio Grande Games", "url": "https://www.riograndegames.com/games/dominion1stedition/"}, {"label": "BoardGameGeek 2008년판", "url": "https://boardgamegeek.com/boardgame/36218/dominion"}], "note": "2008년 구판 기준. 연령은 참고판 표기입니다."},
"dalmuti":{"players": "4~8명", "age": "8세 이상", "duration": "약 30분", "rules": ["같은 숫자의 카드 묶음을 먼저 냅니다.", "다른 사람은 같은 장수로 더 낮은 숫자를 내거나 패스합니다.", "카드를 먼저 다 내면 높은 신분을 얻고 다음 라운드를 시작합니다."], "sources": [{"label": "Buy Le Grand Dalmuti - Board Game - Amigo", "url": "https://www.philibertnet.com/en/amigo/95-le-grand-dalmuti-vo-4007396069204.html"}], "note": "참고판 기준."},
"battle-sheep":{"players": "2~4명", "age": "7세 이상", "duration": "약 15분", "rules": ["목초지 타일을 연결해 게임판을 만듭니다.", "자기 양 무더기 일부를 떼어 직선 방향으로 최대한 멀리 옮깁니다.", "더 움직일 수 없을 때 가장 많은 칸을 점유한 사람이 승리합니다."], "sources": [{"label": "Blue Orange Games - Simply Fun for All -", "url": "https://www.blueorangegames.com/games/battle-sheep"}], "note": "참고판 기준."},
"clue":{"players": "3~6명", "age": "8세 이상", "duration": "약 45분", "rules": ["방을 이동하면서 사건의 용의자·장소·도구에 관한 추측을 합니다.", "다른 플레이어가 보여 주는 카드를 통해 가능성을 제외합니다.", "정답 세 장을 정확히 추리해 사건을 해결하면 승리합니다."], "sources": [{"label": "Clue Game Instructions, Rules & Strategies - Hasbro", "url": "https://instructions.hasbro.com/en-us/instruction/clue-game"}, {"label": "Clue Classic Edition - Labyrinth Games & Puzzles", "url": "https://www.labyrinthdc.com/clue-classic-edition.html"}], "note": "고전판 기준."},
"dobble-animals":{"players": "2~8명", "age": "5세 이상", "duration": "약 10분", "rules": ["두 카드에서 공통으로 등장하는 동물을 찾습니다.", "가장 먼저 동물 이름을 외치고 선택한 미니게임의 규칙대로 처리합니다.", "라운드 종료 후 미니게임의 승리 조건으로 승자를 정합니다."], "sources": [{"label": "보드엠 도블 동물원", "url": "https://boardm.co.kr/product/%EB%8F%84%EB%B8%94-%EB%8F%99%EB%AC%BC%EC%9B%90/3035/category/161/display/1/"}, {"label": "Dobble | asmodee access+", "url": "https://www.asmodeeaccess.com/game/dobble/"}, {"label": "Spot it ! / Dobble, the game of round cards | LOODENS", "url": "https://www.loodens.com/games/dobble/"}], "note": "국내 도블 동물원 참고판 기준."},
"cardline":{"players": "2~8명", "age": "7세 이상", "duration": "약 15분", "rules": ["동물의 크기·무게·수명 중 기준 하나를 선택합니다.", "손에 든 카드의 동물을 순서가 맞을 위치에 놓습니다.", "수치를 공개해 확인하고 손의 카드를 먼저 다 없애면 승리합니다."], "sources": [{"label": "Cardline Animals", "url": "https://www.asmodee.ca/en/product/cardline-animals/"}], "note": "참고판 기준."},
"timeline":{"players": "2~8명", "age": "8세 이상", "duration": "약 15분", "rules": ["연도가 보이지 않게 사건이나 발명 카드를 받습니다.", "카드가 발생한 시점을 추측해 시간 순서에 맞춰 배치합니다.", "날짜를 확인해 틀리면 새 카드를 받고 먼저 손을 비우면 이깁니다."], "sources": [{"label": "Timeline Classic – BGE's Tabletop", "url": "https://bgetabletop.com/products/timeline-classic"}, {"label": "Timeline: Inventions Fan Site | UltraBoardGames", "url": "https://ultraboardgames.com/timeline-inventions/index.php"}], "note": "사진의 틴케이스는 발명판으로 추정되며 세부 판본 확인이 필요합니다."},
"saboteur":{"players": "3~10명", "age": "8세 이상", "duration": "약 30분", "rules": ["비밀 역할 카드를 받아 광부 또는 방해꾼이 됩니다.", "길 카드와 행동 카드로 금에 접근하거나 통로를 막습니다.", "세 라운드 동안 모은 금 점수를 합산합니다."], "sources": [{"label": "Rules_AMIGO.QXP", "url": "https://cs.uwaterloo.ca/~dtompkin/archive/dtlib/base/Saboteur.pdf#page=1"}], "note": "참고판 기준."},
"coloretto":{"players": "2~5명", "age": "8세 이상", "duration": "약 30분", "rules": ["카드를 뽑아 여러 줄 중 하나에 놓거나 원하는 줄을 가져옵니다.", "색깔 세 종류는 최대한 모으되 다른 색은 감점을 피합니다.", "게임 종료 후 색별 점수를 계산합니다."], "sources": [{"label": "ABACUSSPIELE | Coloretto | ein Kartenspiel für 2-5 Personen", "url": "https://abacusspiele.de/produkt/coloretto/"}], "note": "참고판 기준."},
"ubongo":{"players": "1~4명", "age": "8세 이상", "duration": "약 25분", "rules": ["퍼즐판과 주어진 블록을 확인합니다.", "제한 시간 안에 블록을 겹치지 않게 빈칸에 맞춥니다.", "완성한 순서와 성공 여부에 따라 보석을 얻어 승점을 겨룹니다."], "sources": [{"label": "Ubongo", "url": "https://boardgamegeek.com/boardgame/16986/ubongo"}], "note": "참고판 기준."},
"camel-up":{"players": "2~8명", "age": "8세 이상", "duration": "20~30분", "rules": ["낙타의 순위를 예측해 베팅하거나 주사위로 낙타를 이동시킵니다.", "낙타가 다른 낙타 위에 올라타면 함께 이동할 수 있습니다.", "경주 구간과 최종 순위 예측으로 얻은 돈을 계산합니다."], "sources": [{"label": "Camel Up", "url": "https://www.asmodee.ca/en/product/camel-up/"}, {"label": "Camel Up", "url": "https://boardgamegeek.com/boardgame/153938/camel-up/files"}], "note": "2014년 구판 기준."},
"istanbul":{"players": "2~5명", "age": "10세 이상", "duration": "40~60분", "rules": ["상인과 조수를 이동시켜 시장의 여러 시설을 이용합니다.", "조수를 남기거나 회수하면서 상품과 돈을 모읍니다.", "필요한 루비를 먼저 모아 승리를 겨룹니다."], "sources": [{"label": "Istanbul - Rules", "url": "https://world-of-board-games.com.sg/docs/Istanbul.pdf#page=1"}], "note": "참고판 기준."},
"survive":{"players": "2~4명", "age": "8세 이상", "duration": "45~60분", "rules": ["침몰하는 섬에서 자기 사람들을 안전한 섬으로 이동시킵니다.", "지형 타일을 제거하고 배·바다 생물의 움직임을 처리합니다.", "살아남은 사람들의 점수를 합산합니다."], "sources": [{"label": "Survive: Escape from Atlantis!", "url": "https://boardgamegeek.com/boardgame/2653/survive-escape-from-atlantis"}], "note": "참고판 기준."},
"reef":{"players": "2~4명", "age": "8세 이상", "duration": "30~45분", "rules": ["카드를 가져오거나 손에 있는 카드를 사용합니다.", "카드의 산호 조각을 배치하고 완성된 모양에 따라 점수를 얻습니다.", "산호 또는 카드가 소진되는 종료 조건에서 점수를 합산합니다."], "sources": [{"label": "Reef", "url": "https://boardgamegeek.com/boardgame/244228"}], "note": "참고판 기준."},
"wizard":{"players": "3~6명", "age": "10세 이상", "duration": "약 45분", "rules": ["카드를 받은 뒤 이번 라운드에 이길 트릭 수를 예측합니다.", "카드의 숫자와 색, 마법사와 광대의 특수 규칙으로 트릭을 겨룹니다.", "정확한 예측에 점수를 받고 여러 라운드의 합계로 승자를 정합니다."], "sources": [{"label": "U.S. Games 공식 룰북", "url": "https://www.usgamesinc.com/files/attachments/850/2025_Wizard%20rules.pdf#page=2"}, {"label": "# Fantasy Wizard® Card Game", "url": "https://www.usgamesinc.com/files/attachments/1078/FWZ60_rules.pdf#page=1"}], "note": "플레이 시간은 참고값입니다."},
"quacks":{"players": "2~4명", "age": "10세 이상", "duration": "약 45분", "rules": ["주머니에서 재료 칩을 하나씩 뽑아 냄비에 넣습니다.", "폭발 위험을 감안해 적절한 순간에 멈추고 보상을 받습니다.", "새 재료를 구매해 주머니를 강화하며 아홉 라운드의 점수를 겨룹니다."], "sources": [{"label": "Details - Schmidt Spiele", "url": "https://www.schmidtspiele.de/detail/product/the-quacks-of-quedlinburg.html"}, {"label": "Schmidt 공식 룰북", "url": "https://www.schmidtspiele.de/files/Retail/72dpi_PNG/88220_Quack_rules_english_2024.pdf"}], "note": "참고판 기준."}
};
export const getPendingDetails=id=>phaseOneNewDetails[id]?null:(phaseOnePending[id]??pendingDetails[id]??null);
export function getGameDetails(id,game){return enrichPhaseOneDetails(id,phaseOneNewDetails[id]??expansionDetails[id]??gameDetails[id]??additionalDetails[id]??(isAnniversaryGame(game)?expansionDetails['ticket-ride-10th']:null));}
