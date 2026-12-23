#!/usr/bin/env python3
"""校验 data/hexagrams.json 的结构与自洽性（仅用标准库，无第三方依赖）。

用法：
    python scripts/validate.py
退出码 0 表示通过，1 表示发现错误。
"""
from __future__ import annotations

import json
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DATA_FILE = ROOT / "data" / "hexagrams.json"

# 通行本（王弼本）六十四卦卦序
EXPECTED_NAMES = [
    "乾", "坤", "屯", "蒙", "需", "讼", "师", "比", "小畜", "履",
    "泰", "否", "同人", "大有", "谦", "豫", "随", "蛊", "临", "观",
    "噬嗑", "贲", "剥", "复", "无妄", "大畜", "颐", "大过", "坎", "离",
    "咸", "恒", "遁", "大壮", "晋", "明夷", "家人", "睽", "蹇", "解",
    "损", "益", "夬", "姤", "萃", "升", "困", "井", "革", "鼎",
    "震", "艮", "渐", "归妹", "丰", "旅", "巽", "兑", "涣", "节",
    "中孚", "小过", "既济", "未济",
]

# 八卦二进制（自下而上：初爻在最低位；下卦在前、上卦在后）
TRIGRAMS = {
    "乾": "111", "兑": "110", "离": "101", "震": "100",
    "巽": "011", "坎": "010", "艮": "001", "坤": "000",
}

REQUIRED_TEXT_FIELDS = [
    "judgment", "tuan", "xiang", "reading",
    "judgmentNote", "tuanNote", "xiangNote", "summary",
]
REQUIRED_LINE_FIELDS = ["label", "text", "xiang", "note", "xiangNote"]


def expected_label(index: int, yang: bool) -> str:
    num = "九" if yang else "六"
    if index == 0:
        return "初" + num
    if index == 5:
        return "上" + num
    return num + ["初", "二", "三", "四", "五", "上"][index]


def validate(data: object) -> tuple[list[str], dict[str, int]]:
    errors: list[str] = []
    stats = {"hexagrams": 0, "lines": 0}

    if not isinstance(data, list):
        return ["顶层应为数组"], stats
    if len(data) != 64:
        errors.append(f"应为 64 卦，实际 {len(data)} 卦")

    seen_seq: set[int] = set()
    seen_name: set[str] = set()
    seen_full: set[str] = set()
    seen_bin: set[str] = set()

    for pos, gua in enumerate(data, 1):
        if not isinstance(gua, dict):
            errors.append(f"第 {pos} 项不是对象")
            continue
        stats["hexagrams"] += 1
        seq = gua.get("seq")
        name = gua.get("name", "")
        tag = f"第{seq}卦({name or '?'})"

        if seq != pos:
            errors.append(f"{tag}: seq 应为 {pos}，实际 {seq!r}")
        if isinstance(seq, int):
            if seq in seen_seq:
                errors.append(f"{tag}: seq 重复 {seq}")
            seen_seq.add(seq)
        if pos <= len(EXPECTED_NAMES) and name != EXPECTED_NAMES[pos - 1]:
            errors.append(f"{tag}: 卦名应为「{EXPECTED_NAMES[pos - 1]}」，实际「{name}」")
        if not name or name in seen_name:
            errors.append(f"{tag}: name 为空或重复")
        seen_name.add(name)

        full = gua.get("fullName", "")
        if not full or full in seen_full:
            errors.append(f"{tag}: fullName 为空或重复")
        seen_full.add(full)

        binary = gua.get("binary", "")
        if not (isinstance(binary, str) and len(binary) == 6 and set(binary) <= {"0", "1"}):
            errors.append(f"{tag}: binary 应为 6 位 0/1，实际 {binary!r}")
            binary = "000000"
        else:
            lower, upper = gua.get("lower", ""), gua.get("upper", "")
            if lower not in TRIGRAMS or upper not in TRIGRAMS:
                errors.append(f"{tag}: upper/lower 不是有效八卦名：{upper!r}/{lower!r}")
            else:
                expected = TRIGRAMS[lower] + TRIGRAMS[upper]
                if binary != expected:
                    errors.append(f"{tag}: binary={binary} 与 {lower}下{upper}上 应为 {expected}")
        if binary in seen_bin:
            errors.append(f"{tag}: binary 重复 {binary}")
        seen_bin.add(binary)

        for key in REQUIRED_TEXT_FIELDS:
            value = gua.get(key)
            if not isinstance(value, str) or not value.strip():
                errors.append(f"{tag}: 缺少或为空字段 {key}")

        lines = gua.get("lines")
        if not isinstance(lines, list):
            errors.append(f"{tag}: lines 应为数组")
            continue
        if len(lines) not in (6, 7):
            errors.append(f"{tag}: lines 应为 6 爻（乾/坤可含用九/用六），实际 {len(lines)}")
        if len(lines) == 7 and binary not in ("111111", "000000"):
            errors.append(f"{tag}: 仅乾/坤可含第 7 爻")

        for i, line in enumerate(lines):
            stats["lines"] += 1
            ltag = f"{tag} 第{i + 1}爻"
            if not isinstance(line, dict):
                errors.append(f"{ltag}: 不是对象")
                continue
            for key in REQUIRED_LINE_FIELDS:
                value = line.get(key)
                if not isinstance(value, str) or not value.strip():
                    errors.append(f"{ltag}: 缺少或为空字段 {key}")
            yang = line.get("yang")
            if not isinstance(yang, bool):
                errors.append(f"{ltag}: yang 应为布尔值")
                continue
            if i < 6:
                if (binary[i] == "1") != yang:
                    errors.append(f"{ltag}: yang={yang} 与 binary[{i}]={binary[i]} 不一致")
                want = expected_label(i, yang)
                if line.get("label") != want:
                    errors.append(f"{ltag}: label 应为 {want}，实际 {line.get('label')!r}")
            else:
                want = "用九" if yang else "用六"
                if line.get("label") != want:
                    errors.append(f"{ltag}: 第 7 爻 label 应为 {want}，实际 {line.get('label')!r}")

    # 已知文本回归检查：乾卦九四小象（通行本作「或跃在渊」）
    if isinstance(data, list) and data and isinstance(data[0], dict):
        lines = data[0].get("lines") or []
        if len(lines) >= 4:
            xiang = str(lines[3].get("xiang", ""))
            if "或跃或渊" in xiang:
                errors.append("乾卦九四小象仍是误字「或跃或渊」，应为「或跃在渊」")

    return errors, stats


def main() -> int:
    if not DATA_FILE.exists():
        print(f"[FAIL] 找不到数据文件：{DATA_FILE}", file=sys.stderr)
        return 1
    try:
        data = json.loads(DATA_FILE.read_text(encoding="utf-8"))
    except json.JSONDecodeError as exc:
        print(f"[FAIL] JSON 解析失败：{exc}", file=sys.stderr)
        return 1

    errors, stats = validate(data)
    if errors:
        print(f"[FAIL] 发现 {len(errors)} 个问题：", file=sys.stderr)
        for item in errors:
            print(f"  - {item}", file=sys.stderr)
        return 1

    size_kb = DATA_FILE.stat().st_size / 1024
    print(
        f"[OK] 校验通过：{stats['hexagrams']} 卦 / {stats['lines']} 爻，"
        f"数据文件 {size_kb:.1f} KB，结构、卦序、上下卦、二进制与爻位阴阳均一致。"
    )
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
