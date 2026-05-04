import { useUI } from "../../hooks/UIProvider";
import Card from "../base/Card";
import CarouselType1 from "../base/CarouselType1";

export default function SuccessStories() {
    const { t } = useUI();

    const logos = [
        { "id": 1, "name": "1", "className": "text-sm md:text-base leading-snug", "text": "SNEHAL SUBHASH PATIL<br />Selected as LECTURAR at SAI PARAMEDICAL COLLEGE, KALWAN in 2023", "image": "/images/photo.jpg" },
        { "id": 2, "name": "2", "className": "text-sm md:text-base leading-snug", "text": "SNEHAL SUBHASH PATIL<br />Selected as LECTURAR at SAI PARAMEDICAL COLLEGE, KALWAN in 2023", "image": "/images/photo.jpg" },
        { "id": 3, "name": "3", "className": "text-sm md:text-base leading-snug", "text": "SNEHAL SUBHASH PATIL<br />Selected as LECTURAR at SAI PARAMEDICAL COLLEGE, KALWAN in 2023", "image": "/images/photo.jpg" },
        { "id": 4, "name": "4", "className": "text-sm md:text-base leading-snug", "text": "SNEHAL SUBHASH PATIL<br />Selected as LECTURAR at SAI PARAMEDICAL COLLEGE, KALWAN in 2023", "image": "/images/photo.jpg" },
        { "id": 5, "name": "5", "className": "text-sm md:text-base leading-snug", "text": "SNEHAL SUBHASH PATIL<br />Selected as LECTURAR at SAI PARAMEDICAL COLLEGE, KALWAN in 2023", "image": "/images/photo.jpg" },
        { "id": 6, "name": "6", "className": "text-sm md:text-base leading-snug", "text": "SNEHAL SUBHASH PATIL<br />Selected as LECTURAR at SAI PARAMEDICAL COLLEGE, KALWAN in 2023", "image": "/images/photo.jpg" },
        { "id": 7, "name": "7", "className": "text-sm md:text-base leading-snug", "text": "SNEHAL SUBHASH PATIL<br />Selected as LECTURAR at SAI PARAMEDICAL COLLEGE, KALWAN in 2023", "image": "/images/photo.jpg" },
        { "id": 8, "name": "8", "className": "text-sm md:text-base leading-snug", "text": "SNEHAL SUBHASH PATIL<br />Selected as LECTURAR at SAI PARAMEDICAL COLLEGE, KALWAN in 2023", "image": "/images/photo.jpg" }
    ]

    return (
        <div className="max-w-full mx-auto px-4 py-2">
            <Card title="Success Stories of Board">
                <CarouselType1 items={logos} />
            </Card>
        </div>
    );
}
