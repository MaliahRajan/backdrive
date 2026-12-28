speed_cm_s = 20            # made outside any function


def half_speed():
    speed_cm_s = 10        # a new, local name
    print("inside: ", speed_cm_s)


def forgot_return(gap_cm):
    print("the answer is", gap_cm <= 30)


half_speed()
print("outside:", speed_cm_s)

result = forgot_return(25)
print("result: ", result)
