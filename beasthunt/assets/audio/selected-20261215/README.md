# 사용자 선택 음원 — 리소스만 포함

2026-12-15 선택: S5, S6, B-hunt, 추가 승인 S7, S8, S9, D, E. 후속 경로 규칙에 맞춰 Ogg Vorbis로 저장했다. 게임 연결은 다른 도구에서 수행한다. JS/HTML, 오디오 로더, 프리로드, 서비스워커, 캐시 버전은 변경하지 않았다.

## 파일 (audio/ 기준)

- `monsters/모래굴뱀/roar-1.ogg`: S5, 3초, 44.1kHz / mono.
- `monsters/모래굴뱀/roar-2.ogg`: S6, 3초, 44.1kHz / mono.
- `bgm/hunt.ogg`: B-hunt, 25초, 44.1kHz / stereo.
- `monsters/수렁두꺼비/roar-1.ogg`: S7, 3초, 44.1kHz / mono.
- `monsters/번개비늘/roar-1.ogg`: S8, 3초, 44.1kHz / mono.
- `monsters/삼두 용암뱀/roar-1.ogg`: S9, 3초, 44.1kHz / mono.
- `bgm/hunt-2.ogg`: D-storm-hunt, 사냥 대체곡, 25초, 44.1kHz / stereo. **기본 hunt.ogg(B)는 보존**하며 후속 도구에서 이 대체곡을 명시적으로 선택해야 한다.
- `bgm/rage.ogg`: E-magma-boss, 보스·분노용, 25초, 44.1kHz / stereo.

몬스터 폴더명은 최신 한국어 i18n의 실제 이름을 사용한다. 새 S7/S8/S9는 각각 포효 1개뿐이며 attack/hurt/death 등으로 오분류하지 않았다. 모든 몬스터 음원이 이미 개별 파일이므로 all.wav 자동 분할이나 order.txt가 필요 없다. 원본 WAV 묶음 중복은 웹 용량을 줄이기 위해 넣지 않았다.

S5/S6를 같은 종류의 두 포효 변형으로 묶었다. S5의 원래 프롬프트는 모래굴뱀, S6는 심해 괴수였다. 폴더 매핑은 후속 도구 인계를 위한 것이며 실제 게임 매핑·재생은 변경하지 않았다.

모든 파일은 libvorbis quality=2로 원본 WAV에서 직접 압축했다. MP3 중복본은 제거했다. 이 폴더는 문서와 `manifest.json`만 보관한다. manifest의 file 경로는 이 폴더 기준 상대경로다. 정확한 바이트 수·SHA256·원본 SHA256·프롬프트·seed·모델 고정 리비전을 기록했다. WAV/모델 가중치/API 응답은 레포에 포함하지 않는다.

## 다음 도구를 위한 주의점

1. 종류 규칙: `roar`, `attack`, `hurt`, `step`, `break`, `death`의 `종류-번호.ogg`. 현재 선택된 몬스터 파일은 모래굴뱀 roar 2개, 수렁두꺼비/번개비늘/삼두 용암뱀 각각 roar 1개다. 다른 종류나 BGM hub/win/fail은 임의로 복제하지 않았다.
2. 필요 시 지연 로드하고 음소거/사용자 재생 동의 정책을 기존 오디오 시스템에 맞춘다.
3. B/D/E BGM은 각각 청음용 25초 구간이며 **seamless loop가 아니다**. 마지막 0.3초 fade-out이 있어 그대로 반복하면 쉼이 생긴다. 루프 제작/크로스페이드는 후속 적용 범위다.
4. SFX는 사용자 청음본과 같은 원본/게인/짧은 tail fade에서 mono로 압축했다. BGM도 같은 원본과 loudnorm·fade 설정에서 압축했다. 압축본의 청감 동일성은 별도 청음 필요.
5. 디코드 유한값·무음·출력 clipping·용량 검사 통과는 청감 품질 보증이 아니다. 일부 BGM 원본에는 full-scale 샘플이 있으며(각 비율은 manifest 참고) 후처리가 원본 왜곡을 복원한 것은 아니다.
6. 사용자 선택은 음원 선호 승인이다. 사용권 조건 충족/등록 완료를 의미하지 않는다. 상용 게임 연결 전에 `LICENSE-NOTES.md`를 확인한다.
