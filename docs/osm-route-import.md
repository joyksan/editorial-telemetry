# TRANSIT OSM 선로 가져오기

첫 적용 대상은 에노덴 후지사와–가마쿠라 구간이다. `data/osm/enoden.geojson`은 OSM 관계 `1943301` 버전 39의 선로 Way와 정차 위치 Node를 GeoJSON으로 정리한 스냅샷이다. 출처는 © OpenStreetMap contributors이며 데이터는 ODbL 1.0으로 제공된다. [OSM 관계](https://www.openstreetmap.org/relation/1943301) · [저작권 및 라이선스](https://www.openstreetmap.org/copyright)

## 컴파일

```sh
pnpm routes:compile
```

`pnpm build`도 이 명령을 실행하고, Vite가 `public/data/enoden.route.json`을 `dist/data/enoden.route.json`에 복사한다. 입력은 저장소의 스냅샷이므로 빌드는 오프라인에서도 실행할 수 있다.

다른 노선이나 갱신된 스냅샷을 검증할 때는 입력 파일, OSM 관계 ID, 출발역의 OSM Node ID를 전달한다. `--output-dir`로 별도 검증 폴더를 지정할 수 있다.

```sh
node scripts/build-routes.ts \
  --route enoden \
  --input data/osm/enoden.geojson \
  --relation 1943301 \
  --origin node/263260793
```

## OSM에서 다시 내보내기

Overpass Turbo에서 관계와 멤버를 조회한 뒤 **Export → GeoJSON**으로 저장한다. 컴파일러는 `@relations`로 지정한 관계의 멤버를 선택하고 `@id` 또는 GeoJSON `id`로 OSM 객체를 식별한다. [Overpass Turbo GeoJSON 형식](https://wiki.openstreetmap.org/wiki/Overpass_turbo/GeoJSON)

```overpassql
[out:json][timeout:30];
rel(1943301);
(._; >;);
out body;
```

선로 조각은 공유 끝점으로 연결하고 출발역 쪽부터 정렬한다. 잘린 선로, 끊긴 선로, 분기 때문에 주행 경로가 모호한 입력은 오류로 처리한다. 복선과 분기가 있는 노선은 먼저 운행 방향별 관계나 검증한 선로 목록으로 좁힌다.

## 산출물과 연결 지점

- `projection`은 960×540 SVG 전체에 대응하는 지리 좌표 범위다. DEM도 같은 범위로 샘플링할 수 있도록 SVG 좌표와 경위도의 양방향 변환을 제공한다. GeoJSON 입력 좌표는 WGS 84 경도·위도 순서다. [RFC 7946](https://www.rfc-editor.org/rfc/rfc7946.html)
- `trackPoints`와 `trackPathD`는 정렬된 선로와 Haversine 누적 거리를 제공한다. `stations`는 OSM ID와 역 코드, 원래 위치, 선로에 투영한 거리와 이격 거리를 함께 담는다.
- `zones`는 철도 Way의 터널·교량·도로 병용 태그를 `TrackZone`으로 변환한다. 에노덴 스냅샷의 터널·교량은 태그로 식별됐다. 도로 병용 구간은 해당 철도 Way에 `embedded` 계열 태그가 없어 도로 객체와의 대조가 필요하다. [OSM embedded_rails 태그](https://wiki.openstreetmap.org/wiki/Key:embedded_rails)
- `elevM`은 `null`, `hasDemBinary`는 `false`다. GSI DEM을 연결할 때 같은 투영으로 표고를 샘플링하고 터널·교량 표고를 보정한 뒤 시뮬레이터와 워커에 전달한다.

현재 TRANSIT 화면은 시안의 선로, 표고, 시간표를 사용한다. 화면에 OSM 데이터를 적용하는 단계에서는 투영된 선로와 역, 같은 좌표계의 지형을 함께 연결하고 지도에 OSM 출처를 표시한다. [OSMF 출처 표기 지침](https://osmfoundation.org/wiki/Licence/Attribution_Guidelines)
