
#include <iostream>
#include <limits>

#include "RepairTypes.h"
#include "RepairManager.h"
#include "Technician.h"
#include "TechnicianManager.h"
#include "RequestManager.h"

using namespace std;


// ============================================
// DISPLAY REPAIR DETAILS
// ============================================

void displayRepair(Repair* repair, RepairManager& manager)
{
    cout << "\n====================================\n";
    cout << "           REPAIR DETAILS           \n";
    cout << "====================================\n";

    cout << "Problem: " << repair->getProblem() << endl;
    cout << "Category: " << repair->getCategory() << endl;
    cout << "Difficulty: " << repair->getDifficulty() << endl;
    cout << "Estimated Time: "
         << repair->getEstimatedTime() << " minutes\n";

    cout << "\n------ DIAGNOSIS ------\n";
    repair->diagnose();

    cout << "\n------ REQUIRED TOOLS ------\n";
    repair->showTools();

    cout << "\n------ SUGGESTED STEPS ------\n";
    repair->showSteps();

    manager.addToHistory(repair);

    cout << "\nRepair added to history.\n";
}


// ============================================
// SELECT REPAIR CATEGORY
// ============================================

void selectRepairCategory(int category, RepairManager& manager)
{
    int problemChoice;
    Repair* repair = nullptr;

    if (category == 1)
    {
        cout << "\n-------- PLUMBING --------\n";
        cout << "1. Leaking Tap\n";
        cout << "2. Blocked Drain\n";
        cout << "3. Low Water Pressure\n";
        cout << "Enter problem: ";
        cin >> problemChoice;

        if (problemChoice == 1)
            repair = new PlumbingRepair("Leaking Tap", "Easy", 15);
        else if (problemChoice == 2)
            repair = new PlumbingRepair("Blocked Drain", "Medium", 30);
        else if (problemChoice == 3)
            repair = new PlumbingRepair("Low Water Pressure", "Medium", 25);
    }
    else if (category == 2)
    {
        cout << "\n-------- ELECTRICAL --------\n";
        cout << "1. Light Not Working\n";
        cout << "2. Fan Not Working\n";
        cout << "3. Switch Not Working\n";
        cout << "Enter problem: ";
        cin >> problemChoice;

        if (problemChoice == 1)
            repair = new ElectricalRepair("Light Not Working", "Easy", 10);
        else if (problemChoice == 2)
            repair = new ElectricalRepair("Fan Not Working", "Medium", 30);
        else if (problemChoice == 3)
            repair = new ElectricalRepair("Switch Not Working", "Medium", 20);
    }
    else if (category == 3)
    {
        cout << "\n-------- FURNITURE --------\n";
        cout << "1. Squeaky Door\n";
        cout << "2. Loose Chair\n";
        cout << "3. Stuck Drawer\n";
        cout << "Enter problem: ";
        cin >> problemChoice;

        if (problemChoice == 1)
            repair = new FurnitureRepair("Squeaky Door", "Easy", 10);
        else if (problemChoice == 2)
            repair = new FurnitureRepair("Loose Chair", "Easy", 15);
        else if (problemChoice == 3)
            repair = new FurnitureRepair("Stuck Drawer", "Easy", 20);
    }
    else
    {
        cout << "Invalid category.\n";
        return;
    }

    if (repair == nullptr)
    {
        cout << "Invalid problem choice.\n";
        return;
    }

    displayRepair(repair, manager);
}


// ============================================
// ADMIN SECTION
// ============================================

void adminMenu(
    TechnicianManager& technicianManager,
    RequestManager& requestManager
)
{
    int choice;

    do
    {
        cout << "\n====================================\n";
        cout << "             ADMIN PANEL            \n";
        cout << "====================================\n";

        cout << "1. Add Technician\n";
        cout << "2. View All Technicians\n";
        cout << "3. Search Technician\n";
        cout << "4. View All Repair Requests\n";
        cout << "5. Update Request Status\n";
        cout << "6. Assign Technician\n";
        cout << "7. Generate Bill\n";
        cout << "8. Back to Main Menu\n";
      

        cout << "\nEnter your choice: ";
        cin >> choice;

        switch (choice)
        {
            case 1:
            {
                string id, name, phone;
                string specialization, availability;
                int experience;

                cout << "\n------ TECHNICIAN REGISTRATION ------\n";

                cout << "Technician ID: ";
                cin >> id;

                cin.ignore(numeric_limits<streamsize>::max(), '\n');

                cout << "Name: ";
                getline(cin, name);

                cout << "Phone Number: ";
                getline(cin, phone);

                cout << "Specialization (Plumbing/Electrical/Furniture): ";
                getline(cin, specialization);

                cout << "Experience (years): ";
                cin >> experience;

                cin.ignore(numeric_limits<streamsize>::max(), '\n');

                cout << "Availability: ";
                getline(cin, availability);

                if (experience < 0)
                {
                    cout << "Invalid experience value.\n";
                    break;
                }

                Technician technician(
                    id, name, phone,
                    specialization, experience, availability
                );

                technicianManager.addTechnician(technician);
                break;
            }

            case 2:
                technicianManager.displayAllTechnicians();
                break;

            case 3:
            {
                string specialization;

                cout << "Enter specialization: ";
                cin >> specialization;

                technicianManager.searchBySpecialization(specialization);
                break;
            }

            case 4:
                requestManager.displayAllRequests();
                break;

            case 5:
                requestManager.updateRequestStatus();
                break;

            case 6:
                requestManager.assignTechnician();
                break;
            case 7:
                requestManager.generateRequestBill();
                break;

            case 8:
                cout << "Returning to Main Menu...\n";
                break;
            

            

            default:
                cout << "Invalid choice. Try again.\n";
        }

    } while (choice != 8);
}


// ============================================
// CUSTOMER SECTION
// ============================================

void customerMenu(
    RepairManager& repairManager,
    TechnicianManager& technicianManager,
    RequestManager& requestManager
)
{
    int choice;

    do
    {
        cout << "\n====================================\n";
        cout << "           CUSTOMER PANEL           \n";
        cout << "====================================\n";

        cout << "1. Browse Repair Services\n";
        cout << "2. Diagnose a Problem\n";
        cout << "3. Find a Technician\n";
        cout << "4. Submit Repair Request\n";
        cout << "5. Track My Repair Requests\n";
        cout << "6. Back to Main Menu\n";

        cout << "\nEnter your choice: ";
        cin >> choice;

        switch (choice)
        {
            case 1:
            case 2:
            {
                int category;

                cout << "\n===== REPAIR CATEGORIES =====\n";
                cout << "1. Plumbing\n";
                cout << "2. Electrical\n";
                cout << "3. Furniture\n";

                cout << "Select category: ";
                cin >> category;

                selectRepairCategory(category, repairManager);
                break;
            }

            case 3:
            {
                int categoryChoice;
                string specialization;

                cout << "\n===== FIND A TECHNICIAN =====\n";
                cout << "1. Plumbing\n";
                cout << "2. Electrical\n";
                cout << "3. Furniture\n";

                cout << "Select category: ";
                cin >> categoryChoice;

                if (categoryChoice == 1)
                    specialization = "Plumbing";
                else if (categoryChoice == 2)
                    specialization = "Electrical";
                else if (categoryChoice == 3)
                    specialization = "Furniture";
                else
                {
                    cout << "Invalid category.\n";
                    break;
                }

                technicianManager.searchBySpecialization(specialization);
                break;
            }

            case 4:
                requestManager.createRequest();
                break;

            case 5:
            {
                string phone;

                cout << "\n===== TRACK REPAIR REQUESTS =====\n";
                cout << "Enter your registered phone number: ";
                cin >> phone;

                requestManager.viewCustomerRequests(phone);
                break;
            }

            case 6:
                cout << "Returning to Main Menu...\n";
                break;

            default:
                cout << "Invalid choice. Try again.\n";
        }

    } while (choice != 6);
}


// ============================================
// MAIN FUNCTION
// ============================================

int main()
{
    RepairManager repairManager;
    TechnicianManager technicianManager;
    RequestManager requestManager;

    int choice;

    do
    {
        cout << "\n====================================\n";
        cout << "                FIXIT               \n";
        cout << "      HOME REPAIR SERVICE SYSTEM    \n";
        cout << "====================================\n";

        cout << "1. Customer Section\n";
        cout << "2. Admin Section\n";
        cout << "3. Exit\n";

        cout << "\nEnter your choice: ";
        cin >> choice;

        switch (choice)
        {
            case 1:
                customerMenu(
                    repairManager,
                    technicianManager,
                    requestManager
                );
                break;

            case 2:
                adminMenu(
                    technicianManager,
                    requestManager
                );
                break;

            case 3:
                cout << "\nThank you for using FIXIT!\n";
                break;

            default:
                cout << "Invalid choice. Try again.\n";
        }

    } while (choice != 3);

    return 0;
}


//cl /EHsc src\main.cpp src\Repair.cpp src\RepairTypes.cpp src\RepairManager.cpp src\Technician.cpp src\TechnicianManager.cpp src\RepairRequest.cpp src\RequestManager.cpp src\Billing.cpp /Fe:FixIt.exe