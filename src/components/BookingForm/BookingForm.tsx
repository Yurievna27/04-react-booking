import type { Room } from "@/types/room";
import styles from "./BookingForm.module.css";
import { z } from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect, useId } from "react";
import { createBooking } from "@/services/bookingService";
import { toast } from "sonner";

const bookingSchema = z.object({
  roomId: z.string().min(1, "Select a room"),
  name: z
    .string()
    .trim()
    .min(2, "At least 2 characters")
    .max(50, "Up to 50 characters"),
  phone: z
    .string()
    .regex(/^\+380\d{9}$/, { error: "Use the format +380XXXXXXXXX" }),
  email: z.email("Enter a valid email").or(z.literal("")),
  date: z
    .string()
    .min(1, { error: "Select a date" })
    .refine((date) => date >= new Date().toLocaleDateString("en-CA"), {
      error: "This date is in the past",
    }),
  guests: z.coerce.number().min(1, "At least 1 guest"),
  mealPlan: z.string().min(1, "Choose a meal plan"),
  extras: z.array(z.string()),
  comment: z.string().trim().max(200, "Up to 200 characters"),
});
type BookingFormData = z.infer<typeof bookingSchema>;
type BookingFormProps = {
  rooms: Room[];
};

export function BookingForm({ rooms }: BookingFormProps) {
  "use no memo";

  async function handleFormSubmit(data: BookingFormData) {
    try {
      const booking = await createBooking(data);
      toast.success(`Booking created: ${booking.name}, ${booking.date}`);
    } catch {
      setError("root", {
        message: "Could not create the booking.",
      });
    }
  }
  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isSubmitting, isSubmitSuccessful },
  } = useForm({
    resolver: zodResolver(bookingSchema),
    mode: "onTouched",
    defaultValues: {
      roomId: "",
      name: "",
      phone: "",
      email: "",
      date: "",
      guests: 1,
      mealPlan: "",
      extras: [],
      comment: "",
    },
  });
  useEffect(() => {
    if (isSubmitSuccessful) {
      reset();
    }
  }, [isSubmitSuccessful, reset]);
  const fieldId = useId();
  const roomId = `${fieldId}-room`;
  const nameId = `${fieldId}-name`;
  const phoneId = `${fieldId}-phone`;
  const emailId = `${fieldId}-email`;
  const dateId = `${fieldId}-date`;
  const guestsId = `${fieldId}-guests`;
  const commentId = `${fieldId}-comment`;

  return (
    <form
      onSubmit={handleSubmit(handleFormSubmit)}
      className={styles.form}
      noValidate
    >
      <div className={styles.field}>
        <label className={styles.label} htmlFor={roomId}>
          Room
        </label>
        <select
          {...register("roomId")}
          id={roomId}
          className={styles.input}
          defaultValue=""
        >
          <option value="" disabled hidden>
            Select a room
          </option>
          {rooms.map((room) => (
            <option key={room.id} value={room.id} id={roomId}>
              {room.name} · up to {room.capacity} guests
            </option>
          ))}
        </select>
        {errors.roomId && (
          <p className={styles.error}>{errors.roomId.message}</p>
        )}
      </div>

      <div className={styles.row}>
        <div className={styles.field}>
          <label className={styles.label} htmlFor={nameId}>
            Guest name
          </label>
          <input
            className={styles.input}
            type="text"
            id={nameId}
            {...register("name")}
          />
          {errors.name && <p className={styles.error}>{errors.name.message}</p>}
        </div>
        <div className={styles.field}>
          <label className={styles.label} htmlFor={phoneId}>
            Phone
          </label>
          <input
            id={phoneId}
            {...register("phone")}
            className={styles.input}
            type="tel"
            placeholder="+380671234567"
          />
          {errors.phone && (
            <p className={styles.error}>{errors.phone.message}</p>
          )}
        </div>
      </div>

      <div className={styles.field}>
        <label className={styles.label} htmlFor={emailId}>
          Email (optional)
        </label>
        <input
          id={emailId}
          {...register("email")}
          className={styles.input}
          type="email"
        />
        {errors.email && <p className={styles.error}>{errors.email.message}</p>}
      </div>

      <div className={styles.row}>
        <div className={styles.field}>
          <label className={styles.label} htmlFor={dateId}>
            Check-in date
          </label>
          <input
            id={dateId}
            {...register("date")}
            className={styles.input}
            type="date"
          />
          {errors.date && <p className={styles.error}>{errors.date.message}</p>}
        </div>
        <div className={styles.field}>
          <label htmlFor={guestsId} className={styles.label}>
            Guests
          </label>
          <input
            {...register("guests")}
            id={guestsId}
            className={styles.input}
            type="number"
          />
          {errors.guests && (
            <p className={styles.error}>{errors.guests.message}</p>
          )}
        </div>
      </div>

      <fieldset className={styles.group}>
        <legend className={styles.label}>Meal plan</legend>
        <div className={styles.options}>
          <label className={styles.option}>
            <input {...register("mealPlan")} type="radio" value="room-only" />
            Room only
          </label>
          <label className={styles.option}>
            <input {...register("mealPlan")} type="radio" value="breakfast" />
            Breakfast
          </label>
          <label className={styles.option}>
            <input
              {...register("mealPlan")}
              type="radio"
              value="breakfast-dinner"
            />
            Breakfast and dinner
          </label>
          {errors.mealPlan && (
            <p className={styles.error}>{errors.mealPlan.message}</p>
          )}
        </div>
      </fieldset>

      <fieldset className={styles.group}>
        <legend className={styles.label}>Extras (optional)</legend>
        <div className={styles.options}>
          <label className={styles.option}>
            <input {...register("extras")} type="checkbox" value="parking" />
            Parking
          </label>
          <label className={styles.option}>
            <input {...register("extras")} type="checkbox" value="baby-cot" />
            Baby cot
          </label>
          <label className={styles.option}>
            <input
              {...register("extras")}
              type="checkbox"
              value="late-check-in"
            />
            Late check-in
          </label>
          {errors.extras && (
            <p className={styles.error}>{errors.extras.message}</p>
          )}
        </div>
      </fieldset>

      <div className={styles.field}>
        <label htmlFor={commentId} className={styles.label}>
          Comment (optional)
        </label>
        <textarea
          id={commentId}
          {...register("comment")}
          className={styles.textarea}
        />
        {errors.comment && (
          <p className={styles.error}>{errors.comment.message}</p>
        )}
      </div>
      {errors.root && <p className={styles.formError}>{errors.root.message}</p>}
      <button className={styles.button} type="submit" disabled={isSubmitting}>
        {isSubmitting ? "Booking..." : "Book"}
      </button>
    </form>
  );
}
