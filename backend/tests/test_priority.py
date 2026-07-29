import pytest

from app.schemas import calculate_priority


@pytest.mark.parametrize(
    ("impact", "urgency", "expected"),
    [
        (1, 1, 3),
        (5, 5, 15),
        (3, 2, 8),
        (4, 1, 9),
        (2, 5, 9),
        (1, 5, 7),
        (5, 1, 11),
    ],
)
def test_calculate_priority(impact: int, urgency: int, expected: int) -> None:
    assert calculate_priority(impact, urgency) == expected


def test_priority_formula_weighting() -> None:
    high_impact = calculate_priority(5, 1)
    high_urgency = calculate_priority(1, 5)
    assert high_impact > high_urgency
