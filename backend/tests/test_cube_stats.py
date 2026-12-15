import cube_stats

from cube_stats import (
    calculate_average,
    personal_best,
    apply_penalty
)


# Average calculations

def test_average_of_five():
    times = [10, 12, 14, 16, 18]
    assert calculate_average(times, 5) == 14


def test_average_of_twelve():
    times = list(range(1, 13))
    assert calculate_average(times, 12) == 6.5


def test_insufficient_solves():
    times = [10, 12, 14]
    assert calculate_average(times, 5) is None


def test_average_uses_latest_solves():
    times = [50, 10, 12, 14, 16, 18]
    assert calculate_average(times, 5) == 14


def test_average_removes_best_and_worst():
    times = [5, 15, 16, 17, 100]
    assert calculate_average(times, 5) == 16


# Personal best

def test_personal_best():
    times = [15.32, 12.45, 18.21]
    assert personal_best(times) == 12.45


def test_empty_personal_best():
    assert personal_best([]) is None


# Penalties

def test_plus_two_penalty():
    assert apply_penalty(15.50, "+2") == 17.50


def test_dnf_penalty():
    assert apply_penalty(15.50, "DNF") is None


def test_no_penalty():
    assert apply_penalty(15.50, "None") == 15.50


# DNF handling

def test_average_with_one_dnf():
    times = [10, 12, 14, 16, None]
    assert calculate_average(times, 5) == 14


def test_average_with_two_dnfs():
    times = [10, 12, 14, None, None]
    assert calculate_average(times, 5) == "DNF"


# Mean calculations


def test_mean():
    assert cube_stats.calculate_mean([10, 20, 30]) == 20


def test_mean_ignores_dnf():
    assert cube_stats.calculate_mean([10, None, 20]) == 15


def test_empty_mean():
    assert cube_stats.calculate_mean([]) is None


# Consistency calculations

def test_consistency():
    times = [10, 20, 30]
    assert cube_stats.calculate_consistency(times) == 8.16


def test_identical_solves():
    times = [15, 15, 15, 15]
    assert cube_stats.calculate_consistency(times) == 0


def test_consistency_ignores_dnf():
    times = [10, None, 20]
    assert cube_stats.calculate_consistency(times) == 5


def test_insufficient_consistency():
    assert cube_stats.calculate_consistency([15]) is None


# Average of 100

def test_average_of_hundred():
    times = [5] * 5 + [15] * 90 + [100] * 5
    assert calculate_average(times, 100) == 15


def test_ao100_with_five_dnfs():
    times = [15] * 95 + [None] * 5
    assert calculate_average(times, 100) == 15


def test_ao100_with_six_dnfs():
    times = [15] * 94 + [None] * 6
    assert calculate_average(times, 100) == "DNF"
