import { useUI } from "../../hooks/UIProvider";
import Card from "../base/Card";
import CarouselType1 from "../base/CarouselType1";

export default function EmploymentOpportunities() {
    const { t } = useUI();

    const logos = [
        { "id": 1, "name": "1", "className": "text-sm md:text-base font-medium leading-snug", "text": "Maharashtra State Handicapped Finance and Development Corporation", "image": "/images/MHGovtLogo.png" },
        { "id": 2, "name": "2", "className": "text-sm md:text-base font-medium leading-snug", "text": "Maharashtra State Handicapped Finance and Development Corporation", "image": "/images/MSBSVETLogo.jpg" },
        { "id": 3, "name": "3", "className": "text-sm md:text-base font-medium leading-snug", "text": "Maharashtra State Handicapped Finance and Development Corporation", "image": "/images/MHGovtLogo.png" },
        { "id": 4, "name": "4", "className": "text-sm md:text-base font-medium leading-snug", "text": "Maharashtra State Handicapped Finance and Development Corporation", "image": "/images/MSBSVETLogo.jpg" },
        { "id": 5, "name": "5", "className": "text-sm md:text-base font-medium leading-snug", "text": "Maharashtra State Handicapped Finance and Development Corporation", "image": "/images/MHGovtLogo.png" },
        { "id": 6, "name": "6", "className": "text-sm md:text-base font-medium leading-snug", "text": "Maharashtra State Handicapped Finance and Development Corporation", "image": "/images/MSBSVETLogo.jpg" },
        { "id": 7, "name": "7", "className": "text-sm md:text-base font-medium leading-snug", "text": "Maharashtra State Handicapped Finance and Development Corporation", "image": "/images/MHGovtLogo.png" },
        { "id": 8, "name": "8", "className": "text-sm md:text-base font-medium leading-snug", "text": "Maharashtra State Handicapped Finance and Development Corporation", "image": "/images/MSBSVETLogo.jpg" }
    ]

    return (
        <div className="max-w-full mx-auto px-4 py-2">
            <Card title="Apprenticeship, Internship and Employment Opportunities">
                <CarouselType1 items={logos} />
            </Card>
        </div>
    );
}
