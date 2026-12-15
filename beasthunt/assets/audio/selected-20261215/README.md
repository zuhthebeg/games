# 2026-12-15 사용자 승인 음원과 적용

승인: S5~S13 포효, F1~F6 스킬, A 대기실/B 사냥/D 사냥 대체/E 분노 BGM. 기존 선택 기록은 manifest.json, 추가 SFX의 원본·압축 해시는 additional-sfx.json, BGM 확장 출처와 최종 해시는 ../bgm/extension-provenance.json에 있다.

## 현재 파일 및 재생

- monsters/모래굴뱀/roar-{1,2}.ogg: S5/S6. S6는 원래 심해 괴수 프롬프트였지만 사용자 승인 후 모래굴뱀 두 번째 변형으로 분류했다.
- 수렁두꺼비(S7), 번개비늘(S8), 삼두 용암뱀(S9), 수정낫(S10), 성채게(S11), 근원등불(S12), 서리상아(S13): 각 monsters/<이름>/roar-1.ogg. 오디오 로더에 등록하고 기존 포효 이벤트에만 연결. 없는 attack/hurt/death를 임의로 만들지 않았다.
- skills/meteor/{cast,impact}-1.ogg(F1/F2), skills/lightning/{cast,impact}-1.ogg(F3/F4), skills/ice/cast-1.ogg(F5), skills/fire/cast-1.ogg(F6). 기존 속성 proc 시각효과의 발동·낙하/낙뢰 명중 타이밍에 연결. 데미지·확률·네트워크 이벤트 불변.
- bgm/hub.ogg(A): 대기실, 120초. bgm/hunt.ogg(B), hunt-2.ogg(D): 사냥 순환, 각각120초. bgm/rage.ogg(E): 분노, 사용자 추가 지시로 기존25초 파일 바이트 보존.

## 펫·모으기·회피 추가 승인 (#34612)

추가12개 /227,455 bytes. 정확한 승인 원본·최종 바이트와 프롬프트는 pet-action.json. 기존 BGM·괴수·속성스킬 파일은 그대로 유지했다.

- pets/수정낫·근원등불·번개비늘/call-{1,2}.ogg: P1~P6. 사용자가 펫 선택 후 낮은 볼륨으로 인사; 기존 solo/복제 pet row의 특수 행동(burst/skill/heal/combo) 진입·down에서 기상할 때 재생. 일반 bite/zap·idle에는 재생하지 않음. 같은 동작 반복 프레임 무재생, 펫별2.5초 간격,24m 거리 감쇠·무음, 공유4-voice 예산, 종류별2개 연속반복 방지. pause/hide/result/dispose에서 정리하고 resume 첫 표본은 동기화만 하므로 밀린 스킬을 재생하지 않음. 원격 row 상태 기반 소리는 read-only 관측이며 새 권위 이벤트가 아님.
- charge/stage-1.ogg(CH1), stage-2.ogg(CH2), full-1.ogg(CH3): 기존 gs_charge_1/2/3 또는 charge 이벤트를 대체. 대검/해머 단계와 비중장 무기 단계는 기존 clv 참조. 지속 charge loop·충전시간/스태미나·전투 수치는 변경하지 않음.
- movement/evade-1.ogg(EV1), roll-1.ogg(RL1): 현재 게임에서 회피와 구르기는 하나의 roll 동작이므로 한 번에 한 파일만 번갈아 재생. 기존 roll/gs_roll을 대체하고 구형 합성/샘플과 겹치지 않음.
- movement/perfect-dodge-1.ogg(JD1): 기존 just 성공 소리를 대체(동일 큐를 사용하는 저스트 가드에도 적용). 성공이 나중에 판정되므로 구르기 시작음과 성공 강조음은 서로 다른 타이밍에 난다.

지연 프리로드/실패 캐시/즉시 대체 유지. 대기실에서 선택 전 펫·행동 파일 네트워크 요청 없음. 승인된 OGG 바이트를 재인코딩 없이 그대로 사용했으며 작은 볼륨/피치 지터만 런타임에서 적용한다.

## 확장 방식·제한

Flash 런타임은 오디오 입력 기반 continuation 옵션이 없다. A/B/D는 **원본25초 + 동일 악기/템포 텍스트로 독립 생성한100초 구간 - 5초 equal-power crossfade = 120초**로 편집했다. 단순반복이 아니며 모델이 원곡을 듣고 이어 쓴 결과도 아니다. 원본/추가 원본 WAV는 레포 밖에 보존.

각 구간 loudnorm(-18 LUFS/-2dBTP), 최종 재조정/짧은 끝 fade, Ogg Vorbis q2. 측정 기반 루프 포인트와0.6초 재생 크로스페이드는 runtime manifest.json에 있다. 긴 곡은 끝 근처에서 순환해 처음15초만 반복되는 문제를 막는다. 지연 로드·캐시·음소거/음악별 볼륨·백그라운드 정지/복귀·사냥 종료·대기실 전환 적용. 초기 페이지 로드에서 오디오를 자동 요청/자동재생하지 않는다.

디코드·무음·유한값·출력 clipping·연결 구간 검사와 사용자 원본 선호 승인은 새 확장 구간의 음악적 자연스러움/원본의 baked-in 왜곡 없음/권리 독점성을 보증하지 않는다. 새120초 확장본과 압축/접합/루프의 최종 청감은 사용자 확인 필요. 상용 등록/매출 요건은 LICENSE-NOTES.md 참고; 가입·약관 동의를 대신하지 않았으며 충족 확인을 주장하지 않는다.
