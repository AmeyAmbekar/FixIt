#include <iostream>
using namespace std;

class Complex
{
    float real, imag;

public:
    Complex()
    {
        real = 0;
        imag = 0;
    }

    Complex(float r, float i)
    {
        real = r;
        imag = i;
    }

    void add(Complex c)
    {
        cout << "Addition = " << real + c.real << " + " << imag + c.imag << "i" << endl;
    }

    void subtract(Complex c)
    {
        cout << "Subtraction = " << real - c.real << " + " << imag - c.imag << "i" << endl;
    }

    void multiply(Complex c)
    {
        cout << "Multiplication = "
             << real * c.real - imag * c.imag << " + "
             << real * c.imag + imag * c.real << "i" << endl;
    }
};

int main()
{
    Complex c1(3, 4);
    Complex c2(2, 5);

    c1.add(c2);
    c1.subtract(c2);
    c1.multiply(c2);

    return 0;
}