from statistics import mean, pstdev
from math import ceil


def calculate_average(times, size):
    if size < 3 or len(times) < size:
        return None

    recent_times = times[-size:]

    # Remove the fastest and slowest 5%
    trim_count = ceil(size * 0.05)

    dnf_count = recent_times.count(None)

    if dnf_count > trim_count:
        return "DNF"

    valid_times = sorted(
        time for time in recent_times if time is not None
    )

    # Remove fastest solves
    valid_times = valid_times[trim_count:]

    # DNFs count towards the slowest solves
    remaining_trim = trim_count - dnf_count

    if remaining_trim > 0:
        valid_times = valid_times[:-remaining_trim]

    return round(mean(valid_times), 2)


def personal_best(times):
    valid_times = [time for time in times if time is not None]

    if not valid_times:
        return None

    return min(valid_times)


def apply_penalty(time, penalty):
    if penalty == "+2":
        return round(time + 2, 2)

    if penalty == "DNF":
        return None

    return time


def calculate_mean(times):
    valid_times = [time for time in times if time is not None]

    if not valid_times:
        return None

    return round(mean(valid_times), 2)


def calculate_consistency(times):
    valid_times = [time for time in times if time is not None]

    if len(valid_times) < 2:
        return None

    return round(pstdev(valid_times), 2)
